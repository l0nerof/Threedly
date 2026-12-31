import type { Tables } from "@/src/business/types/database.generated";
import { downloadsMonth } from "@/src/business/utils/downloadsMonth";

type DatabaseTables = {
  categories: Tables<"categories">;
  category_groups: Tables<"category_groups">;
  downloads: Tables<"downloads">;
  favorites: Tables<"favorites">;
  models: Tables<"models">;
  profiles: Tables<"profiles">;
};
type TableName = keyof DatabaseTables;
type Row = Record<string, unknown>;

const SOME_DAY = "2026-05-01T10:00:00.000Z";

function emptyTables(): { [Name in TableName]: DatabaseTables[Name][] } {
  return {
    categories: [],
    category_groups: [],
    downloads: [],
    favorites: [],
    models: [],
    profiles: [],
  };
}

/** The tables that the public pages read, and who reads them. */
export const database = {
  viewerId: null as string | null,
  /** These tables and functions answer with an error. */
  broken: new Set<TableName | "auth" | "get_profile_overview">(),
  /** What is asked from now on is answered only after this. */
  gate: null as Promise<void> | null,
  tables: emptyTables(),
};

export function resetDatabase() {
  database.viewerId = null;
  database.broken.clear();
  database.gate = null;
  database.tables = emptyTables();
}

/** Its id is its slug. */
export function addCategoryGroup(slug: string, name_ua = slug, name_en = slug) {
  database.tables.category_groups.push({
    id: slug,
    slug,
    name_ua,
    name_en,
    created_at: SOME_DAY,
    sort_order: database.tables.category_groups.length,
  });
}

/** Its id is its slug. */
export function addCategory(
  slug: string,
  name_ua: string,
  name_en: string,
  group_id = "furniture",
) {
  database.tables.categories.push({
    id: slug,
    slug,
    name_ua,
    name_en,
    created_at: SOME_DAY,
    group_id,
    is_featured: false,
    sort_order: database.tables.categories.length,
  });
}

/** Someone who may publish. Their id is their username. */
export function addDesigner(
  username: string,
  profile: Partial<Tables<"profiles">> = {},
) {
  database.tables.profiles.push({
    id: username,
    username,
    avatar_path: null,
    bio: null,
    can_upload: true,
    created_at: SOME_DAY,
    downloads_limit_monthly: 5,
    downloads_used_this_month: 0,
    plan_key: "free",
    updated_at: SOME_DAY,
    ...profile,
  });
}

/** Now, unless another day is given. */
export function addDownload(
  user_id: string,
  model_id: string | null,
  created_at = new Date().toISOString(),
) {
  const { downloads } = database.tables;
  const id = `download-${downloads.length + 1}`;
  downloads.push({ id, user_id, model_id, created_at });
}

/** Each later one is saved a second after the one before. */
export function addFavorite(user_id: string, model_id: string) {
  const { favorites } = database.tables;
  const created_at = new Date(
    Date.parse(SOME_DAY) + favorites.length * 1000,
  ).toISOString();
  favorites.push({ user_id, model_id, created_at });
}

/** Published ones, called «Model 1», «Model 2» and so on. */
export function addModels(
  count: number,
  model: Partial<Tables<"models">> = {},
) {
  const { models } = database.tables;

  for (let added = 0; added < count; added += 1) {
    const number = models.length + 1;
    models.push({
      id: `model-${number}`,
      slug: `model-${number}`,
      title_ua: `Model ${number}`,
      title_en: `Model ${number}`,
      category_id: "sofas",
      cover_image_path: `/covers/${number}.webp`,
      // The later added, the newer.
      created_at: new Date(Date.parse(SOME_DAY) + number * 1000).toISOString(),
      creator_id: null,
      deletion_pending: false,
      description_en: null,
      description_ua: null,
      download_count: 0,
      file_format: "glb",
      file_size_bytes: null,
      is_featured: false,
      minimum_plan: "free",
      polygon_count: null,
      preview_model_path: null,
      published_at: SOME_DAY,
      status: "published",
      updated_at: SOME_DAY,
      ...model,
    });
  }
}

/** PostgREST's answer to a page past the end. */
const PAST_THE_END = {
  code: "PGRST103",
  message: "Requested range not satisfiable",
};

/** Postgres's regular expression, for the letters of any alphabet. */
function toRegExp(pattern: string) {
  return new RegExp(
    pattern
      .replaceAll("\\m", "(?<![\\p{L}\\p{N}_])")
      .replaceAll("\\M", "(?![\\p{L}\\p{N}_])"),
    "iu",
  );
}

/** One condition of an `or`, such as `title_en.imatch.sofa`. */
function meets(row: Row, condition: string) {
  const [column, operator] = condition.split(".", 2);
  const value = condition.slice(`${column}.${operator}.`.length);

  switch (operator) {
    case "imatch":
      return row[column] !== null && toRegExp(value).test(String(row[column]));
    case "in":
      return value.slice(1, -1).split(",").includes(String(row[column]));
    case "is":
      return value === "null" && row[column] === null;
    default:
      throw new Error(`Unknown operator: ${operator}`);
  }
}

function compare(left: unknown, right: unknown) {
  if (left === right) return 0;
  return String(left) < String(right) ? -1 : 1;
}

/** The model that a favorite is of. */
function modelOf({ model_id }: Row) {
  const { categories, models } = database.tables;
  const model = models.find(({ id }) => id === model_id);

  return model
    ? {
        ...model,
        category: categories.find(({ id }) => id === model.category_id) ?? null,
      }
    : null;
}

/** Filters, sorts and counts rows as PostgREST does. */
class MemoryQuery {
  private readonly table: TableName;
  private rows: Row[];
  private readonly sorts: { column: string; ascending: boolean }[] = [];
  private firstRow = 0;
  private maxRows = Infinity;
  private isCountOnly = false;
  /** Which of a category's embedded models count. */
  private modelStatus: unknown;
  private newRow: Row | null = null;
  private isDelete = false;
  private readonly gate = database.gate;

  constructor(table: TableName) {
    this.table = table;
    this.rows = database.tables[table];
  }

  select(_columns?: string, { head = false } = {}) {
    this.isCountOnly = head;
    return this;
  }

  /** Changes nothing when the same row is there. */
  upsert(row: Row) {
    this.newRow = row;
    return this;
  }

  delete() {
    this.isDelete = true;
    return this;
  }

  eq(column: string, value: unknown) {
    if (column === "models.status") this.modelStatus = value;
    else
      this.rows = this.rows.filter((row) =>
        column === "model.status"
          ? modelOf(row)?.status === value
          : row[column] === value,
      );
    return this;
  }

  gt(column: string, value: string) {
    this.rows = this.rows.filter((row) => compare(row[column], value) > 0);
    return this;
  }

  gte(column: string, value: string) {
    this.rows = this.rows.filter((row) => compare(row[column], value) >= 0);
    return this;
  }

  in(column: string, values: unknown[]) {
    this.rows = this.rows.filter((row) => values.includes(row[column]));
    return this;
  }

  or(conditions: string) {
    // The commas inside of brackets belong to a list of values.
    const all = conditions.split(/,(?![^(]*\))/);
    this.rows = this.rows.filter((row) =>
      all.some((condition) => meets(row, condition)),
    );
    return this;
  }

  abortSignal() {
    return this;
  }

  ilike(column: string, pattern: string) {
    const part = pattern.replaceAll(/%|\\/g, "").toLowerCase();
    this.rows = this.rows.filter((row) =>
      String(row[column]).toLowerCase().includes(part),
    );
    return this;
  }

  order(column: string, { ascending = true } = {}) {
    this.sorts.push({ column, ascending });
    return this;
  }

  limit(maxRows: number) {
    this.maxRows = maxRows;
    return this;
  }

  range(from: number, to: number) {
    this.firstRow = from;
    this.maxRows = to - from + 1;
    return this;
  }

  async maybeSingle() {
    const { data, error } = this.answer();
    return { data: data?.[0] ?? null, error };
  }

  // Awaited as it is, like the real one.
  then<Result>(use: (answer: ReturnType<MemoryQuery["answer"]>) => Result) {
    return Promise.resolve(this.gate)
      .then(() => this.answer())
      .then(use);
  }

  private answer() {
    if (database.broken.has(this.table)) {
      const error = { message: `${this.table} cannot be read` };
      return { data: null, count: null, error };
    }
    if (this.newRow || this.isDelete) {
      this.change();
      return { data: null, count: null, error: null };
    }
    if (this.firstRow > 0 && this.firstRow >= this.rows.length) {
      return { data: null, count: this.rows.length, error: PAST_THE_END };
    }
    if (this.isCountOnly) {
      return { data: null, count: this.rows.length, error: null };
    }

    const sorted = [...this.rows].sort((left, right) => {
      for (const { column, ascending } of this.sorts) {
        const order =
          typeof left[column] === "number"
            ? Number(left[column]) - Number(right[column])
            : compare(left[column], right[column]);
        if (order !== 0) return ascending ? order : -order;
      }
      return 0;
    });
    const data = sorted
      .slice(this.firstRow, this.firstRow + this.maxRows)
      .map((row) => this.embed(row));

    return { data, count: this.rows.length, error: null };
  }

  private change() {
    const table: Row[] = database.tables[this.table];
    const { newRow } = this;

    for (const row of this.isDelete ? this.rows : []) {
      table.splice(table.indexOf(row), 1);
    }
    if (
      newRow &&
      !table.some((row) =>
        Object.entries(newRow).every(
          ([column, value]) => row[column] === value,
        ),
      )
    ) {
      table.push({ created_at: new Date().toISOString(), ...newRow });
    }
  }

  /** With the rows of other tables that the queries ask for. */
  private embed(row: Row): Row {
    const { categories, category_groups } = database.tables;

    if (this.table === "category_groups") {
      return {
        ...row,
        categories: categories.filter(({ group_id }) => group_id === row.id),
      };
    }
    if (this.table === "favorites") {
      return { ...row, model: modelOf(row) };
    }

    if (this.table === "categories") {
      return {
        ...row,
        group: category_groups.find(({ id }) => id === row.group_id) ?? null,
        models: [{ count: this.countModels(row.id) }],
      };
    }
    if (this.table === "models") {
      return {
        ...row,
        category: categories.find(({ id }) => id === row.category_id) ?? null,
      };
    }
    return row;
  }

  private countModels(categoryId: unknown) {
    return database.tables.models.filter(
      ({ category_id, status }) =>
        category_id === categoryId &&
        (this.modelStatus === undefined || status === this.modelStatus),
    ).length;
  }
}

/** What the database counts for the one who asks. */
function profileOverview() {
  const { downloads, models, profiles } = database.tables;
  const profile = profiles.find(({ id }) => id === database.viewerId);
  if (!profile) return null;

  const { end, start } = downloadsMonth();
  const month = downloads.filter(
    ({ created_at, user_id }) =>
      user_id === profile.id &&
      created_at >= start.toISOString() &&
      created_at < end.toISOString(),
  );

  return {
    profile_id: profile.id,
    plan_key: profile.plan_key,
    downloads_limit_monthly: profile.downloads_limit_monthly,
    downloads_used_this_month: month.length,
    published_uploads: models.filter(
      ({ creator_id }) => creator_id === profile.id,
    ).length,
    favorite_models: 0,
  };
}

type AuthListener = (event: "SIGNED_OUT", session: null) => void;
const authListeners = new Set<AuthListener>();

/** Stands in for a Supabase client, on the server and in the browser. */
export function createDatabaseClientMock() {
  return {
    auth: {
      getUser: async () => ({
        data: { user: database.viewerId ? { id: database.viewerId } : null },
        error: null,
      }),
      onAuthStateChange: (listener: AuthListener) => {
        authListeners.add(listener);
        const unsubscribe = () => authListeners.delete(listener);
        return { data: { subscription: { unsubscribe } } };
      },
      signOut: async () => {
        if (database.broken.has("auth")) {
          return { error: { message: "The session cannot be ended" } };
        }
        database.viewerId = null;
        for (const listener of authListeners) listener("SIGNED_OUT", null);
        return { error: null };
      },
    },
    from: (table: TableName) => new MemoryQuery(table),
    rpc: (name: "get_profile_overview") => ({
      abortSignal: () => ({
        maybeSingle: async () =>
          database.broken.has(name)
            ? { data: null, error: { message: `${name} cannot be asked` } }
            : { data: profileOverview(), error: null },
      }),
    }),
  };
}

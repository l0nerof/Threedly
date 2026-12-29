import type { Tables } from "@/src/business/types/database.generated";

type DatabaseTables = {
  categories: Tables<"categories">;
  category_groups: Tables<"category_groups">;
  models: Tables<"models">;
  profiles: Tables<"profiles">;
};
type TableName = keyof DatabaseTables;
type Row = Record<string, unknown>;

const SOME_DAY = "2026-05-01T10:00:00.000Z";

function emptyTables(): { [Name in TableName]: DatabaseTables[Name][] } {
  return { categories: [], category_groups: [], models: [], profiles: [] };
}

/** The tables that the public pages read, and who reads them. */
export const database = {
  viewerId: null as string | null,
  /** These tables answer with an error. */
  broken: new Set<TableName>(),
  tables: emptyTables(),
};

export function resetDatabase() {
  database.viewerId = null;
  database.broken.clear();
  database.tables = emptyTables();
}

/** Its id is its slug. */
export function addCategoryGroup(slug: string) {
  database.tables.category_groups.push({
    id: slug,
    slug,
    name_ua: slug,
    name_en: slug,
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

function compare(left: unknown, right: unknown) {
  if (left === right) return 0;
  return String(left) < String(right) ? -1 : 1;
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

  constructor(table: TableName) {
    this.table = table;
    this.rows = database.tables[table];
  }

  select(_columns?: string, { head = false } = {}) {
    this.isCountOnly = head;
    return this;
  }

  eq(column: string, value: unknown) {
    if (column === "models.status") this.modelStatus = value;
    else this.rows = this.rows.filter((row) => row[column] === value);
    return this;
  }

  in(column: string, values: unknown[]) {
    this.rows = this.rows.filter((row) => values.includes(row[column]));
    return this;
  }

  ilike(column: string, pattern: string) {
    const part = pattern.replaceAll("%", "").toLowerCase();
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
    return Promise.resolve(this.answer()).then(use);
  }

  private answer() {
    if (database.broken.has(this.table)) {
      const error = { message: `${this.table} cannot be read` };
      return { data: null, count: null, error };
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
      .map((row) =>
        this.table === "categories"
          ? { ...row, models: [{ count: this.countModels(row.id) }] }
          : row,
      );

    return { data, count: this.rows.length, error: null };
  }

  private countModels(categoryId: unknown) {
    return database.tables.models.filter(
      ({ category_id, status }) =>
        category_id === categoryId &&
        (this.modelStatus === undefined || status === this.modelStatus),
    ).length;
  }
}

/** Stands in for a Supabase client on the server. */
export function createDatabaseClientMock() {
  return {
    auth: {
      getUser: async () => ({
        data: { user: database.viewerId ? { id: database.viewerId } : null },
        error: null,
      }),
    },
    from: (table: TableName) => new MemoryQuery(table),
  };
}

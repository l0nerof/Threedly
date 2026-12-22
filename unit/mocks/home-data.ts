import type { Tables } from "@/src/business/types/database.generated";

type HomeTables = {
  categories: Tables<"categories">;
  models: Tables<"models">;
  profiles: Tables<"profiles">;
};
type TableName = keyof HomeTables;
type Row = Record<string, unknown>;

const SOME_DAY = "2026-05-01T10:00:00.000Z";

function emptyTables(): { [Name in TableName]: HomeTables[Name][] } {
  return { categories: [], models: [], profiles: [] };
}

/** The database behind the home page, and who reads it. */
export const homeData = {
  viewerId: null as string | null,
  /** These tables answer with an error. */
  broken: new Set<TableName>(),
  tables: emptyTables(),
};

export function resetHomeData() {
  homeData.viewerId = null;
  homeData.broken.clear();
  homeData.tables = emptyTables();
}

/** Its id is its slug. */
export function addCategory(slug: string, name_ua: string, name_en: string) {
  homeData.tables.categories.push({
    id: slug,
    slug,
    name_ua,
    name_en,
    created_at: SOME_DAY,
    group_id: "furniture",
    is_featured: false,
    sort_order: homeData.tables.categories.length,
  });
}

/** Someone who may publish. Their id is their username. */
export function addDesigner(
  username: string,
  profile: Partial<Tables<"profiles">> = {},
) {
  homeData.tables.profiles.push({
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
  const { models } = homeData.tables;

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

function compare(left: unknown, right: unknown) {
  if (left === right) return 0;
  return String(left) < String(right) ? -1 : 1;
}

/** Filters, sorts and counts rows as PostgREST does. */
class MemoryQuery {
  private readonly table: TableName;
  private rows: Row[];
  private readonly sorts: { column: string; ascending: boolean }[] = [];
  private maxRows = Infinity;
  /** Which of a category's embedded models count. */
  private modelStatus: unknown;

  constructor(table: TableName) {
    this.table = table;
    this.rows = homeData.tables[table];
  }

  select() {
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

  order(column: string, { ascending = true } = {}) {
    this.sorts.push({ column, ascending });
    return this;
  }

  limit(maxRows: number) {
    this.maxRows = maxRows;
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
    if (homeData.broken.has(this.table)) {
      const error = { message: `${this.table} cannot be read` };
      return { data: null, count: null, error };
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
      .slice(0, this.maxRows)
      .map((row) =>
        this.table === "categories"
          ? { ...row, models: [{ count: this.countModels(row.id) }] }
          : row,
      );

    return { data, count: this.rows.length, error: null };
  }

  private countModels(categoryId: unknown) {
    return homeData.tables.models.filter(
      ({ category_id, status }) =>
        category_id === categoryId &&
        (this.modelStatus === undefined || status === this.modelStatus),
    ).length;
  }
}

export function createHomeClientMock() {
  return {
    auth: {
      getUser: async () => ({
        data: { user: homeData.viewerId ? { id: homeData.viewerId } : null },
        error: null,
      }),
    },
    from: (table: TableName) => new MemoryQuery(table),
  };
}

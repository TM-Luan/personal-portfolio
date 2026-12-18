import "server-only";
import { getDatabasePool, hasDatabaseConfig } from "@/server/shared/database.server";
import {
  JOURNEY_ITEMS,
  PORTFOLIO_PROJECTS,
  TECH_GROUPS,
  type JourneyItem,
  type ProjectItem,
  type TechGroup,
} from "./data";
import type {
  JourneyInput,
  ProjectInput,
  ReorderDirection,
  TechStackInput,
} from "./validation";

export interface ProjectRecord extends ProjectItem {
  id: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface JourneyRecord extends JourneyItem {
  id: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface TechStackRecord {
  id: string;
  category: string;
  name: string;
  icon: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioHomeData {
  projects: ProjectItem[];
  journey: JourneyItem[];
  techGroups: TechGroup[];
}

export class PortfolioConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PortfolioConflictError";
  }
}

interface ProjectRow {
  id: string | number;
  slug: string;
  title: string;
  description: string;
  image_url: string;
  technologies: unknown;
  github_url: string;
  demo_url: string;
  is_featured: boolean;
  sort_order: number;
  created_at: Date | string;
  updated_at: Date | string;
}

interface JourneyRow {
  id: string | number;
  period: string;
  type: string;
  title: string;
  subtitle: string;
  description: string;
  sort_order: number;
  created_at: Date | string;
  updated_at: Date | string;
}

interface TechStackRow {
  id: string | number;
  category: string;
  name: string;
  icon_url: string;
  sort_order: number;
  created_at: Date | string;
  updated_at: Date | string;
}

const nowIso = new Date().toISOString();

const inMemoryProjects: ProjectRecord[] = PORTFOLIO_PROJECTS.map((item, idx) => ({
  ...item,
  id: String(idx + 1),
  sortOrder: idx + 1,
  createdAt: nowIso,
  updatedAt: nowIso,
}));

const inMemoryJourney: JourneyRecord[] = JOURNEY_ITEMS.map((item, idx) => ({
  ...item,
  id: String(idx + 1),
  sortOrder: idx + 1,
  createdAt: nowIso,
  updatedAt: nowIso,
}));

const inMemoryTechStack: TechStackRecord[] = TECH_GROUPS.flatMap((group) =>
  group.items.map((item, idx) => ({
    id: `${group.category}-${idx + 1}`,
    category: group.category,
    name: item.name,
    icon: item.icon,
    sortOrder: idx + 1,
    createdAt: nowIso,
    updatedAt: nowIso,
  })),
);

function isPgUniqueViolation(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as { code?: string }).code === "23505";
}

function mapProjectRow(row: ProjectRow): ProjectRecord {
  const techs = Array.isArray(row.technologies)
    ? row.technologies.filter((t): t is string => typeof t === "string")
    : [];

  return {
    id: String(row.id),
    slug: row.slug,
    title: row.title,
    description: row.description,
    imageUrl: row.image_url,
    technologies: techs,
    githubUrl: row.github_url,
    demoUrl: row.demo_url,
    isFeatured: Boolean(row.is_featured),
    sortOrder: Number(row.sort_order) || 0,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

function mapJourneyRow(row: JourneyRow): JourneyRecord {
  return {
    id: String(row.id),
    period: row.period,
    type: row.type,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    sortOrder: Number(row.sort_order) || 0,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

function mapTechStackRow(row: TechStackRow): TechStackRecord {
  return {
    id: String(row.id),
    category: row.category,
    name: row.name,
    icon: row.icon_url,
    sortOrder: Number(row.sort_order) || 0,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

function groupTechStack(records: TechStackRecord[]): TechGroup[] {
  const groups = new Map<string, TechGroup>();
  for (const item of records) {
    let group = groups.get(item.category);
    if (!group) {
      group = { category: item.category, items: [] };
      groups.set(item.category, group);
    }
    group.items.push({ name: item.name, icon: item.icon });
  }
  return Array.from(groups.values());
}

function sortProjectsInMemory(items: ProjectRecord[]): ProjectRecord[] {
  return [...items].sort((a, b) => {
    if (a.isFeatured !== b.isFeatured) {
      return a.isFeatured ? -1 : 1;
    }
    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }
    return a.id.localeCompare(b.id);
  });
}

function sortJourneyInMemory(items: JourneyRecord[]): JourneyRecord[] {
  return [...items].sort((a, b) =>
    a.sortOrder !== b.sortOrder ? a.sortOrder - b.sortOrder : a.id.localeCompare(b.id),
  );
}

function sortTechInMemory(items: TechStackRecord[]): TechStackRecord[] {
  return [...items].sort((a, b) => {
    const catCmp = a.category.localeCompare(b.category);
    if (catCmp !== 0) return catCmp;
    return a.sortOrder !== b.sortOrder ? a.sortOrder - b.sortOrder : a.id.localeCompare(b.id);
  });
}

function reorderSliceInMemory<T extends { id: string; sortOrder: number }>(
  ordered: T[],
  id: string,
  direction: ReorderDirection,
): boolean {
  const idx = ordered.findIndex((item) => item.id === id);
  if (idx === -1) return false;

  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= ordered.length) {
    return true;
  }

  const swapped = [...ordered];
  const [moved] = swapped.splice(idx, 1);
  swapped.splice(targetIdx, 0, moved);
  swapped.forEach((item, index) => {
    item.sortOrder = index + 1;
  });
  return true;
}

async function reorderRowsInDb(
  table: "portfolio_projects" | "portfolio_journey" | "portfolio_tech_stack",
  orderedIds: string[],
  id: string,
  direction: ReorderDirection,
): Promise<boolean> {
  const idx = orderedIds.indexOf(id);
  if (idx === -1) return false;

  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= orderedIds.length) {
    return true;
  }

  const nextOrder = [...orderedIds];
  const [moved] = nextOrder.splice(idx, 1);
  nextOrder.splice(targetIdx, 0, moved);

  const pool = getDatabasePool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (let i = 0; i < nextOrder.length; i += 1) {
      await client.query(
        `UPDATE ${table} SET sort_order = $1, updated_at = NOW() WHERE id = $2`,
        [i + 1, nextOrder[i]],
      );
    }
    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function getPortfolioHomeData(): Promise<PortfolioHomeData> {
  if (!hasDatabaseConfig()) {
    return {
      projects: PORTFOLIO_PROJECTS,
      journey: JOURNEY_ITEMS,
      techGroups: TECH_GROUPS,
    };
  }

  try {
    const [projects, journey, techItems] = await Promise.all([
      listProjects(),
      listJourneyItems(),
      listTechStackItems(),
    ]);

    return {
      projects: projects.length > 0 ? projects : PORTFOLIO_PROJECTS,
      journey: journey.length > 0 ? journey : JOURNEY_ITEMS,
      techGroups: techItems.length > 0 ? groupTechStack(techItems) : TECH_GROUPS,
    };
  } catch {
    return {
      projects: PORTFOLIO_PROJECTS,
      journey: JOURNEY_ITEMS,
      techGroups: TECH_GROUPS,
    };
  }
}

// --- Projects CRUD ---

export async function listProjects(): Promise<ProjectRecord[]> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    const result = await pool.query<ProjectRow>(
      `SELECT id, slug, title, description, image_url, technologies, github_url, demo_url,
              is_featured, sort_order, created_at, updated_at
       FROM portfolio_projects
       ORDER BY is_featured DESC, sort_order ASC, id ASC`,
    );
    return result.rows.map(mapProjectRow);
  }
  return sortProjectsInMemory(inMemoryProjects);
}

export async function createProject(input: ProjectInput): Promise<ProjectRecord> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    try {
      const result = await pool.query<ProjectRow>(
        `INSERT INTO portfolio_projects
           (slug, title, description, image_url, technologies, github_url, demo_url, is_featured, sort_order)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9)
         RETURNING id, slug, title, description, image_url, technologies, github_url, demo_url,
                   is_featured, sort_order, created_at, updated_at`,
        [
          input.slug,
          input.title,
          input.description,
          input.imageUrl,
          JSON.stringify(input.technologies),
          input.githubUrl,
          input.demoUrl,
          input.isFeatured,
          input.sortOrder,
        ],
      );
      return mapProjectRow(result.rows[0]);
    } catch (err) {
      if (isPgUniqueViolation(err)) {
        throw new PortfolioConflictError("A project with this slug already exists.");
      }
      throw err;
    }
  }

  if (inMemoryProjects.some((p) => p.slug === input.slug)) {
    throw new PortfolioConflictError("A project with this slug already exists.");
  }

  const now = new Date().toISOString();
  const record: ProjectRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  inMemoryProjects.push(record);
  return record;
}

export async function updateProject(
  id: string,
  input: ProjectInput,
): Promise<ProjectRecord | null> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    try {
      const result = await pool.query<ProjectRow>(
        `UPDATE portfolio_projects
         SET slug = $2,
             title = $3,
             description = $4,
             image_url = $5,
             technologies = $6::jsonb,
             github_url = $7,
             demo_url = $8,
             is_featured = $9,
             sort_order = $10,
             updated_at = NOW()
         WHERE id = $1
         RETURNING id, slug, title, description, image_url, technologies, github_url, demo_url,
                   is_featured, sort_order, created_at, updated_at`,
        [
          id,
          input.slug,
          input.title,
          input.description,
          input.imageUrl,
          JSON.stringify(input.technologies),
          input.githubUrl,
          input.demoUrl,
          input.isFeatured,
          input.sortOrder,
        ],
      );
      return result.rows[0] ? mapProjectRow(result.rows[0]) : null;
    } catch (err) {
      if (isPgUniqueViolation(err)) {
        throw new PortfolioConflictError("A project with this slug already exists.");
      }
      throw err;
    }
  }

  const existing = inMemoryProjects.find((p) => p.id === id);
  if (!existing) return null;

  if (inMemoryProjects.some((p) => p.slug === input.slug && p.id !== id)) {
    throw new PortfolioConflictError("A project with this slug already exists.");
  }

  Object.assign(existing, input, { updatedAt: new Date().toISOString() });
  return existing;
}

export async function deleteProject(id: string): Promise<boolean> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    const result = await pool.query(`DELETE FROM portfolio_projects WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  const idx = inMemoryProjects.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  inMemoryProjects.splice(idx, 1);
  return true;
}

export async function reorderProject(id: string, direction: ReorderDirection): Promise<boolean> {
  const items = await listProjects();
  if (hasDatabaseConfig()) {
    return reorderRowsInDb(
      "portfolio_projects",
      items.map((item) => item.id),
      id,
      direction,
    );
  }
  return reorderSliceInMemory(items, id, direction);
}

// --- Journey CRUD ---

export async function listJourneyItems(): Promise<JourneyRecord[]> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    const result = await pool.query<JourneyRow>(
      `SELECT id, period, type, title, subtitle, description, sort_order, created_at, updated_at
       FROM portfolio_journey
       ORDER BY sort_order ASC, id ASC`,
    );
    return result.rows.map(mapJourneyRow);
  }
  return sortJourneyInMemory(inMemoryJourney);
}

export async function createJourneyItem(input: JourneyInput): Promise<JourneyRecord> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    const result = await pool.query<JourneyRow>(
      `INSERT INTO portfolio_journey (period, type, title, subtitle, description, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, period, type, title, subtitle, description, sort_order, created_at, updated_at`,
      [input.period, input.type, input.title, input.subtitle, input.description, input.sortOrder],
    );
    return mapJourneyRow(result.rows[0]);
  }

  const now = new Date().toISOString();
  const record: JourneyRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  inMemoryJourney.push(record);
  return record;
}

export async function updateJourneyItem(
  id: string,
  input: JourneyInput,
): Promise<JourneyRecord | null> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    const result = await pool.query<JourneyRow>(
      `UPDATE portfolio_journey
       SET period = $2,
           type = $3,
           title = $4,
           subtitle = $5,
           description = $6,
           sort_order = $7,
           updated_at = NOW()
       WHERE id = $1
       RETURNING id, period, type, title, subtitle, description, sort_order, created_at, updated_at`,
      [id, input.period, input.type, input.title, input.subtitle, input.description, input.sortOrder],
    );
    return result.rows[0] ? mapJourneyRow(result.rows[0]) : null;
  }

  const existing = inMemoryJourney.find((item) => item.id === id);
  if (!existing) return null;
  Object.assign(existing, input, { updatedAt: new Date().toISOString() });
  return existing;
}

export async function deleteJourneyItem(id: string): Promise<boolean> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    const result = await pool.query(`DELETE FROM portfolio_journey WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  const idx = inMemoryJourney.findIndex((item) => item.id === id);
  if (idx === -1) return false;
  inMemoryJourney.splice(idx, 1);
  return true;
}

export async function reorderJourneyItem(id: string, direction: ReorderDirection): Promise<boolean> {
  const items = await listJourneyItems();
  if (hasDatabaseConfig()) {
    return reorderRowsInDb(
      "portfolio_journey",
      items.map((item) => item.id),
      id,
      direction,
    );
  }
  return reorderSliceInMemory(items, id, direction);
}

// --- Tech Stack CRUD ---

export async function listTechStackItems(): Promise<TechStackRecord[]> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    const result = await pool.query<TechStackRow>(
      `SELECT id, category, name, icon_url, sort_order, created_at, updated_at
       FROM portfolio_tech_stack
       ORDER BY category ASC, sort_order ASC, id ASC`,
    );
    return result.rows.map(mapTechStackRow);
  }
  return sortTechInMemory(inMemoryTechStack);
}

export async function createTechStackItem(input: TechStackInput): Promise<TechStackRecord> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    try {
      const result = await pool.query<TechStackRow>(
        `INSERT INTO portfolio_tech_stack (category, name, icon_url, sort_order)
         VALUES ($1, $2, $3, $4)
         RETURNING id, category, name, icon_url, sort_order, created_at, updated_at`,
        [input.category, input.name, input.icon, input.sortOrder],
      );
      return mapTechStackRow(result.rows[0]);
    } catch (err) {
      if (isPgUniqueViolation(err)) {
        throw new PortfolioConflictError("This technology already exists in the selected category.");
      }
      throw err;
    }
  }

  if (
    inMemoryTechStack.some(
      (item) =>
        item.category.toLowerCase() === input.category.toLowerCase() &&
        item.name.toLowerCase() === input.name.toLowerCase(),
    )
  ) {
    throw new PortfolioConflictError("This technology already exists in the selected category.");
  }

  const now = new Date().toISOString();
  const record: TechStackRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  inMemoryTechStack.push(record);
  return record;
}

export async function updateTechStackItem(
  id: string,
  input: TechStackInput,
): Promise<TechStackRecord | null> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    try {
      const result = await pool.query<TechStackRow>(
        `UPDATE portfolio_tech_stack
         SET category = $2,
             name = $3,
             icon_url = $4,
             sort_order = $5,
             updated_at = NOW()
         WHERE id = $1
         RETURNING id, category, name, icon_url, sort_order, created_at, updated_at`,
        [id, input.category, input.name, input.icon, input.sortOrder],
      );
      return result.rows[0] ? mapTechStackRow(result.rows[0]) : null;
    } catch (err) {
      if (isPgUniqueViolation(err)) {
        throw new PortfolioConflictError("This technology already exists in the selected category.");
      }
      throw err;
    }
  }

  const existing = inMemoryTechStack.find((item) => item.id === id);
  if (!existing) return null;

  if (
    inMemoryTechStack.some(
      (item) =>
        item.id !== id &&
        item.category.toLowerCase() === input.category.toLowerCase() &&
        item.name.toLowerCase() === input.name.toLowerCase(),
    )
  ) {
    throw new PortfolioConflictError("This technology already exists in the selected category.");
  }

  Object.assign(existing, input, { updatedAt: new Date().toISOString() });
  return existing;
}

export async function deleteTechStackItem(id: string): Promise<boolean> {
  if (hasDatabaseConfig()) {
    const pool = getDatabasePool();
    const result = await pool.query(`DELETE FROM portfolio_tech_stack WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  const idx = inMemoryTechStack.findIndex((item) => item.id === id);
  if (idx === -1) return false;
  inMemoryTechStack.splice(idx, 1);
  return true;
}

export async function reorderTechStackItem(
  id: string,
  direction: ReorderDirection,
): Promise<boolean> {
  const allItems = await listTechStackItems();
  const target = allItems.find((item) => item.id === id);
  if (!target) return false;

  const sameCategory = allItems.filter((item) => item.category === target.category);
  if (hasDatabaseConfig()) {
    return reorderRowsInDb(
      "portfolio_tech_stack",
      sameCategory.map((item) => item.id),
      id,
      direction,
    );
  }
  return reorderSliceInMemory(sameCategory, id, direction);
}

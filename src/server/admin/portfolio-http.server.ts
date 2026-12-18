import "server-only";
import type { NextRequest } from "next/server";
import { requireAdminSession } from "@/modules/admin/session.server";
import {
  PortfolioConflictError,
  createJourneyItem,
  createProject,
  createTechStackItem,
  deleteJourneyItem,
  deleteProject,
  deleteTechStackItem,
  listJourneyItems,
  listProjects,
  listTechStackItems,
  reorderJourneyItem,
  reorderProject,
  reorderTechStackItem,
  updateJourneyItem,
  updateProject,
  updateTechStackItem,
} from "@/modules/portfolio/service.server";
import {
  isValidReorderDirection,
  validateJourneyInput,
  validateProjectInput,
  validateTechStackInput,
  type ReorderDirection,
  type ValidationResult,
} from "@/modules/portfolio/validation";
import { jsonOk, jsonProblem } from "@/server/shared/http-response.server";

async function parseJsonObject(
  request: NextRequest,
): Promise<{ body: Record<string, unknown> } | { error: ReturnType<typeof jsonProblem> }> {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return { error: jsonProblem(400, "Invalid JSON", "Request body must be valid JSON.") };
  }

  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return {
      error: jsonProblem(400, "Invalid Request", "Request body must be a JSON object."),
    };
  }

  return { body: payload as Record<string, unknown> };
}

function unauthorizedProblem() {
  return jsonProblem(401, "Unauthorized", "Admin authentication required.");
}

async function handleList<T>(loader: () => Promise<T[]>) {
  const session = await requireAdminSession();
  if (!session) return unauthorizedProblem();
  const items = await loader();
  return jsonOk({ items });
}

async function handleCreate<TInput, TRecord>(
  request: NextRequest,
  validator: (raw: Record<string, unknown>) => ValidationResult<TInput>,
  creator: (input: TInput) => Promise<TRecord>,
) {
  const session = await requireAdminSession();
  if (!session) return unauthorizedProblem();

  const parsed = await parseJsonObject(request);
  if ("error" in parsed) return parsed.error;

  const validation = validator(parsed.body);
  if (!validation.valid) {
    return jsonProblem(400, "Validation Failed", "Please check the highlighted fields.", validation.errors);
  }

  try {
    const created = await creator(validation.sanitized);
    return jsonOk(created, 201);
  } catch (err) {
    if (err instanceof PortfolioConflictError) {
      return jsonProblem(409, "Conflict", err.message);
    }
    throw err;
  }
}

async function handleUpdate<TInput, TRecord>(
  request: NextRequest,
  id: string,
  entityLabel: string,
  validator: (raw: Record<string, unknown>) => ValidationResult<TInput>,
  updater: (id: string, input: TInput) => Promise<TRecord | null>,
) {
  const session = await requireAdminSession();
  if (!session) return unauthorizedProblem();

  const parsed = await parseJsonObject(request);
  if ("error" in parsed) return parsed.error;

  const validation = validator(parsed.body);
  if (!validation.valid) {
    return jsonProblem(400, "Validation Failed", "Please check the highlighted fields.", validation.errors);
  }

  try {
    const updated = await updater(id, validation.sanitized);
    if (!updated) {
      return jsonProblem(404, "Not Found", `${entityLabel} not found.`);
    }
    return jsonOk(updated);
  } catch (err) {
    if (err instanceof PortfolioConflictError) {
      return jsonProblem(409, "Conflict", err.message);
    }
    throw err;
  }
}

async function handleDelete(
  id: string,
  entityLabel: string,
  deleter: (id: string) => Promise<boolean>,
) {
  const session = await requireAdminSession();
  if (!session) return unauthorizedProblem();

  const deleted = await deleter(id);
  if (!deleted) {
    return jsonProblem(404, "Not Found", `${entityLabel} not found.`);
  }
  return jsonOk({ ok: true, id });
}

async function handleReorder(
  request: NextRequest,
  entityLabel: string,
  reorderer: (id: string, direction: ReorderDirection) => Promise<boolean>,
) {
  const session = await requireAdminSession();
  if (!session) return unauthorizedProblem();

  const parsed = await parseJsonObject(request);
  if ("error" in parsed) return parsed.error;

  const id = typeof parsed.body.id === "string" || typeof parsed.body.id === "number"
    ? String(parsed.body.id).trim()
    : "";
  const direction = parsed.body.direction;

  if (!id || !isValidReorderDirection(direction)) {
    return jsonProblem(400, "Validation Failed", "Provide valid id and direction ('up' or 'down').");
  }

  const ok = await reorderer(id, direction);
  if (!ok) {
    return jsonProblem(404, "Not Found", `${entityLabel} not found.`);
  }
  return jsonOk({ ok: true });
}

// Projects
export const handleListAdminProjects = () => handleList(listProjects);
export const handleCreateAdminProject = (request: NextRequest) =>
  handleCreate(request, validateProjectInput, createProject);
export const handleUpdateAdminProject = (request: NextRequest, id: string) =>
  handleUpdate(request, id, "Project", validateProjectInput, updateProject);
export const handleDeleteAdminProject = (id: string) =>
  handleDelete(id, "Project", deleteProject);
export const handleReorderAdminProjects = (request: NextRequest) =>
  handleReorder(request, "Project", reorderProject);

// Journey
export const handleListAdminJourney = () => handleList(listJourneyItems);
export const handleCreateAdminJourney = (request: NextRequest) =>
  handleCreate(request, validateJourneyInput, createJourneyItem);
export const handleUpdateAdminJourney = (request: NextRequest, id: string) =>
  handleUpdate(request, id, "Journey item", validateJourneyInput, updateJourneyItem);
export const handleDeleteAdminJourney = (id: string) =>
  handleDelete(id, "Journey item", deleteJourneyItem);
export const handleReorderAdminJourney = (request: NextRequest) =>
  handleReorder(request, "Journey item", reorderJourneyItem);

// Tech Stack
export const handleListAdminTechStack = () => handleList(listTechStackItems);
export const handleCreateAdminTechStack = (request: NextRequest) =>
  handleCreate(request, validateTechStackInput, createTechStackItem);
export const handleUpdateAdminTechStack = (request: NextRequest, id: string) =>
  handleUpdate(request, id, "Tech stack item", validateTechStackInput, updateTechStackItem);
export const handleDeleteAdminTechStack = (id: string) =>
  handleDelete(id, "Tech stack item", deleteTechStackItem);
export const handleReorderAdminTechStack = (request: NextRequest) =>
  handleReorder(request, "Tech stack item", reorderTechStackItem);

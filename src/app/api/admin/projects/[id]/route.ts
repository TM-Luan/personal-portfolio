import type { NextRequest } from "next/server";
import {
  handleDeleteAdminProject,
  handleUpdateAdminProject,
} from "@/server/admin/portfolio-http.server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return handleUpdateAdminProject(request, id);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return handleDeleteAdminProject(id);
}

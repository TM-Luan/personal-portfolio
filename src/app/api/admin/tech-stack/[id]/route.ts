import type { NextRequest } from "next/server";
import {
  handleDeleteAdminTechStack,
  handleUpdateAdminTechStack,
} from "@/server/admin/portfolio-http.server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return handleUpdateAdminTechStack(request, id);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return handleDeleteAdminTechStack(id);
}

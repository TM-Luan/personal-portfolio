import type { NextRequest } from "next/server";
import {
  handleDeleteAdminJourney,
  handleUpdateAdminJourney,
} from "@/server/admin/portfolio-http.server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return handleUpdateAdminJourney(request, id);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return handleDeleteAdminJourney(id);
}

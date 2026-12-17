import type { NextRequest } from "next/server";
import {
  handleDeleteAdminMessage,
  handleUpdateAdminMessage,
} from "@/server/admin/messages-http.server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return handleUpdateAdminMessage(request, id);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return handleDeleteAdminMessage(id);
}

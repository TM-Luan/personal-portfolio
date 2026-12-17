import "server-only";
import type { NextRequest } from "next/server";
import { requireAdminSession } from "@/modules/admin/session.server";
import { isValidContactStatus } from "@/modules/admin/validation";
import {
  deleteContactMessage,
  listContactMessages,
  updateContactMessageStatus,
} from "@/modules/contact/service.server";
import { jsonOk, jsonProblem } from "@/server/shared/http-response.server";

export async function handleListAdminMessages(request: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return jsonProblem(401, "Unauthorized", "Admin authentication required.");
  }

  const statusParam = request.nextUrl.searchParams.get("status");
  if (statusParam !== null && statusParam !== "" && !isValidContactStatus(statusParam)) {
    return jsonProblem(400, "Invalid Status", "Status must be Unread, Read, or Archived.");
  }

  const result = await listContactMessages({
    status: statusParam && isValidContactStatus(statusParam) ? statusParam : undefined,
  });

  return jsonOk(result);
}

export async function handleUpdateAdminMessage(request: NextRequest, id: string) {
  const session = await requireAdminSession();
  if (!session) {
    return jsonProblem(401, "Unauthorized", "Admin authentication required.");
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonProblem(400, "Invalid JSON", "Request body must be valid JSON.");
  }

  if (typeof payload !== "object" || payload === null) {
    return jsonProblem(400, "Invalid Request", "Request body must be a JSON object.");
  }

  const body = payload as Record<string, unknown>;
  if (!isValidContactStatus(body.status)) {
    return jsonProblem(400, "Validation Failed", "Status must be Unread, Read, or Archived.", {
      status: ["Status must be Unread, Read, or Archived."],
    });
  }

  const updated = await updateContactMessageStatus(id, body.status);
  if (!updated) {
    return jsonProblem(404, "Not Found", "Contact message not found.");
  }

  return jsonOk(updated);
}

export async function handleDeleteAdminMessage(id: string) {
  const session = await requireAdminSession();
  if (!session) {
    return jsonProblem(401, "Unauthorized", "Admin authentication required.");
  }

  const deleted = await deleteContactMessage(id);
  if (!deleted) {
    return jsonProblem(404, "Not Found", "Contact message not found.");
  }

  return jsonOk({ ok: true, id });
}

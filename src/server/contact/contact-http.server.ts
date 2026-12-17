import "server-only";
import type { NextRequest } from "next/server";
import { createContactMessage } from "@/modules/contact/service.server";
import { validateContactInput } from "@/modules/contact/validation";
import { jsonOk, jsonProblem } from "@/server/shared/http-response.server";
import { checkRateLimit } from "@/server/shared/rate-limiter.server";

const CONTACT_RATE_LIMIT = 5;
const CONTACT_WINDOW_MS = 60_000;

export async function handleCreateContactMessage(request: NextRequest) {
  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`contact:${clientIp}`, CONTACT_RATE_LIMIT, CONTACT_WINDOW_MS)) {
    return jsonProblem(429, "Too Many Requests", "Please wait a minute before sending another message.");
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
  const validation = validateContactInput({
    name: typeof body.name === "string" ? body.name : "",
    email: typeof body.email === "string" ? body.email : "",
    message: typeof body.message === "string" ? body.message : "",
  });

  if (!validation.valid) {
    return jsonProblem(400, "Validation Failed", "One or more fields are invalid.", validation.errors);
  }

  const created = await createContactMessage(validation.sanitized);
  return jsonOk(
    {
      id: created.id,
      status: created.status,
      createdAt: created.createdAt,
    },
    201,
  );
}

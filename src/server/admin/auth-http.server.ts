import "server-only";
import type { NextRequest } from "next/server";
import {
  authenticateAdminCredentials,
  clearAdminSessionCookie,
  createAdminSessionCookie,
  getAdminAuthConfig,
} from "@/modules/admin/session.server";
import { validateAdminLoginInput } from "@/modules/admin/validation";
import { jsonOk, jsonProblem } from "@/server/shared/http-response.server";
import { checkRateLimit } from "@/server/shared/rate-limiter.server";

const LOGIN_RATE_LIMIT = 5;
const LOGIN_WINDOW_MS = 60_000;

export async function handleAdminLogin(request: NextRequest) {
  if (!getAdminAuthConfig()) {
    return jsonProblem(
      503,
      "Service Unavailable",
      "Admin authentication is not configured on the server.",
    );
  }

  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`admin-login:${clientIp}`, LOGIN_RATE_LIMIT, LOGIN_WINDOW_MS)) {
    return jsonProblem(
      429,
      "Too Many Requests",
      "Too many login attempts. Please wait a minute and try again.",
    );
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
  const validation = validateAdminLoginInput({
    username: typeof body.username === "string" ? body.username : "",
    password: typeof body.password === "string" ? body.password : "",
  });

  if (!validation.valid) {
    return jsonProblem(400, "Validation Failed", "Invalid login credentials.", validation.errors);
  }

  const authenticated = authenticateAdminCredentials(
    validation.sanitized.username,
    validation.sanitized.password,
  );

  if (!authenticated) {
    return jsonProblem(401, "Unauthorized", "Invalid username or password.");
  }

  await createAdminSessionCookie(validation.sanitized.username);
  return jsonOk({ ok: true, username: validation.sanitized.username });
}

export async function handleAdminLogout() {
  await clearAdminSessionCookie();
  return jsonOk({ ok: true });
}

import "server-only";
import { cookies } from "next/headers";
import {
  signAdminSessionToken,
  verifyAdminPassword,
  verifyAdminSessionToken,
  verifyAdminUsername,
  type AdminSessionPayload,
} from "./session-token";

export const ADMIN_SESSION_COOKIE_NAME = "portfolio_admin_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

interface AdminAuthConfig {
  username: string;
  passwordHash?: string;
  passwordPlain?: string;
  sessionSecret: string;
}

export function getAdminAuthConfig(): AdminAuthConfig | null {
  const username = process.env.ADMIN_USERNAME?.trim();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const passwordPlain = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET?.trim();

  if (!username || !sessionSecret || (!passwordHash && !passwordPlain)) {
    return null;
  }

  return {
    username,
    passwordHash,
    passwordPlain,
    sessionSecret,
  };
}

export function authenticateAdminCredentials(username: string, password: string): boolean {
  const config = getAdminAuthConfig();
  if (!config) {
    return false;
  }

  const userMatch = verifyAdminUsername(username, config.username);
  const passwordMatch = verifyAdminPassword(password, config.passwordHash, config.passwordPlain);
  return userMatch && passwordMatch;
}

export async function createAdminSessionCookie(username: string): Promise<void> {
  const config = getAdminAuthConfig();
  if (!config) {
    throw new Error("Admin authentication is not configured.");
  }

  const exp = Date.now() + SESSION_DURATION_MS;
  const token = signAdminSessionToken({ sub: username, exp }, config.sessionSecret);
  const cookieStore = await cookies();

  cookieStore.set(ADMIN_SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_DURATION_MS / 1000),
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE_NAME);
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const config = getAdminAuthConfig();
  if (!config) {
    return null;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  return verifyAdminSessionToken(token, config.sessionSecret);
}

export async function requireAdminSession(): Promise<AdminSessionPayload | null> {
  return getAdminSession();
}

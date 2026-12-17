import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";

export interface AdminSessionPayload {
  sub: string;
  exp: number;
}

function constantTimeEqualStrings(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

export function signAdminSessionToken(payload: AdminSessionPayload, secret: string): string {
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = createHmac("sha256", secret).update(encodedPayload).digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function verifyAdminSessionToken(
  token: string,
  secret: string,
  nowMs = Date.now(),
): AdminSessionPayload | null {
  if (!token || !secret) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, providedSignature] = parts;
  if (!encodedPayload || !providedSignature) {
    return null;
  }

  const expectedSignature = createHmac("sha256", secret).update(encodedPayload).digest("base64url");
  if (!constantTimeEqualStrings(providedSignature, expectedSignature)) {
    return null;
  }

  try {
    const raw = Buffer.from(encodedPayload, "base64url").toString("utf8");
    const parsed = JSON.parse(raw) as Partial<AdminSessionPayload>;
    if (
      typeof parsed.sub !== "string" ||
      parsed.sub.length === 0 ||
      typeof parsed.exp !== "number" ||
      !Number.isFinite(parsed.exp)
    ) {
      return null;
    }

    if (parsed.exp <= nowMs) {
      return null;
    }

    return { sub: parsed.sub, exp: parsed.exp };
  } catch {
    return null;
  }
}

export function verifyAdminPassword(
  providedPassword: string,
  configuredHash?: string,
  configuredPlain?: string,
): boolean {
  if (configuredHash && configuredHash.startsWith("scrypt:")) {
    const parts = configuredHash.split(":");
    if (parts.length !== 3) {
      return false;
    }
    const [, saltHex, expectedHex] = parts;
    if (!saltHex || !expectedHex) {
      return false;
    }

    try {
      const expectedBuf = Buffer.from(expectedHex, "hex");
      const derivedBuf = scryptSync(providedPassword, saltHex, expectedBuf.length);
      return expectedBuf.length === derivedBuf.length && timingSafeEqual(derivedBuf, expectedBuf);
    } catch {
      return false;
    }
  }

  if (configuredPlain && configuredPlain.length > 0) {
    return constantTimeEqualStrings(providedPassword, configuredPlain);
  }

  return false;
}

export function verifyAdminUsername(providedUsername: string, configuredUsername: string): boolean {
  return constantTimeEqualStrings(providedUsername, configuredUsername);
}

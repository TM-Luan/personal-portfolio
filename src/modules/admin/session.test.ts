import { scryptSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  signAdminSessionToken,
  verifyAdminPassword,
  verifyAdminSessionToken,
  verifyAdminUsername,
} from "./session-token";

describe("admin session tokens", () => {
  const secret = "test-session-secret-32-chars-minimum";

  it("signs and verifies a valid non-expired token", () => {
    const now = 1_700_000_000_000;
    const token = signAdminSessionToken({ sub: "admin", exp: now + 60_000 }, secret);
    const verified = verifyAdminSessionToken(token, secret, now);

    expect(verified).toEqual({ sub: "admin", exp: now + 60_000 });
  });

  it("rejects expired tokens", () => {
    const now = 1_700_000_000_000;
    const token = signAdminSessionToken({ sub: "admin", exp: now - 1 }, secret);

    expect(verifyAdminSessionToken(token, secret, now)).toBeNull();
  });

  it("rejects tampered tokens or wrong secret", () => {
    const now = 1_700_000_000_000;
    const token = signAdminSessionToken({ sub: "admin", exp: now + 60_000 }, secret);
    const tampered = `${token}x`;

    expect(verifyAdminSessionToken(tampered, secret, now)).toBeNull();
    expect(verifyAdminSessionToken(token, "wrong-secret", now)).toBeNull();
  });
});

describe("admin credential verification", () => {
  it("verifies plain password in constant time", () => {
    expect(verifyAdminPassword("my-pass", undefined, "my-pass")).toBe(true);
    expect(verifyAdminPassword("wrong-pass", undefined, "my-pass")).toBe(false);
  });

  it("verifies scrypt password hash", () => {
    const salt = "0123456789abcdef";
    const hash = scryptSync("my-secure-pass", salt, 64).toString("hex");
    const formatted = `scrypt:${salt}:${hash}`;

    expect(verifyAdminPassword("my-secure-pass", formatted)).toBe(true);
    expect(verifyAdminPassword("wrong-pass", formatted)).toBe(false);
  });

  it("verifies username", () => {
    expect(verifyAdminUsername("luan", "luan")).toBe(true);
    expect(verifyAdminUsername("other", "luan")).toBe(false);
  });
});

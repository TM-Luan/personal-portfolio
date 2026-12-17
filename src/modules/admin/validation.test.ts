import { describe, expect, it } from "vitest";
import { isValidContactStatus, validateAdminLoginInput } from "./validation";

describe("validateAdminLoginInput", () => {
  it("accepts valid username and password", () => {
    const result = validateAdminLoginInput({
      username: "  admin  ",
      password: "super-secret-password",
    });

    expect(result.valid).toBe(true);
    expect(result.sanitized.username).toBe("admin");
    expect(result.errors).toEqual({});
  });

  it("rejects empty username or password", () => {
    const result = validateAdminLoginInput({
      username: "   ",
      password: "",
    });

    expect(result.valid).toBe(false);
    expect(result.errors.username).toBeDefined();
    expect(result.errors.password).toBeDefined();
  });
});

describe("isValidContactStatus", () => {
  it("accepts Unread, Read, Archived", () => {
    expect(isValidContactStatus("Unread")).toBe(true);
    expect(isValidContactStatus("Read")).toBe(true);
    expect(isValidContactStatus("Archived")).toBe(true);
  });

  it("rejects invalid statuses", () => {
    expect(isValidContactStatus("Deleted")).toBe(false);
    expect(isValidContactStatus("")).toBe(false);
    expect(isValidContactStatus(null)).toBe(false);
  });
});

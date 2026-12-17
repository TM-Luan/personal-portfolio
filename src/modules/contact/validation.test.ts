import { describe, expect, it } from "vitest";
import { validateContactInput } from "./validation";

describe("validateContactInput", () => {
  it("accepts valid trimmed input", () => {
    const result = validateContactInput({
      name: "  Minh Luan  ",
      email: "  luan@example.com  ",
      message: "Hello, I would like to discuss a portfolio project.",
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.sanitized.name).toBe("Minh Luan");
    expect(result.sanitized.email).toBe("luan@example.com");
  });

  it("rejects short name, invalid email, and short message", () => {
    const result = validateContactInput({
      name: "A",
      email: "not-an-email",
      message: "Too short",
    });

    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeDefined();
    expect(result.errors.email).toBeDefined();
    expect(result.errors.message).toBeDefined();
  });
});

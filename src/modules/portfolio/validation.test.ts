import { describe, expect, it } from "vitest";
import {
  isValidReorderDirection,
  validateJourneyInput,
  validateProjectInput,
  validateTechStackInput,
} from "./validation";

describe("portfolio validation", () => {
  it("validates and sanitizes valid project input", () => {
    const result = validateProjectInput({
      slug: "  My-Project-1 ",
      title: "  My Project ",
      description: "A full-stack web application built with Next.js and Postgres.",
      imageUrl: "/images/project.png",
      technologies: "Next.js, TypeScript, Postgres",
      githubUrl: "https://github.com/example/repo",
      demoUrl: "",
      isFeatured: true,
      sortOrder: "2",
    });

    expect(result.valid).toBe(true);
    expect(result.sanitized).toEqual({
      slug: "my-project-1",
      title: "My Project",
      description: "A full-stack web application built with Next.js and Postgres.",
      imageUrl: "/images/project.png",
      technologies: ["Next.js", "TypeScript", "Postgres"],
      githubUrl: "https://github.com/example/repo",
      demoUrl: "",
      isFeatured: true,
      sortOrder: 2,
    });
  });

  it("rejects invalid project slug and unsafe URLs", () => {
    const result = validateProjectInput({
      slug: "Invalid Slug!",
      title: "A",
      description: "Short",
      imageUrl: "javascript:alert(1)",
      technologies: [],
      githubUrl: "ftp://example.com/repo",
      demoUrl: "//evil.com",
      isFeatured: false,
      sortOrder: -5,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.slug).toBeDefined();
    expect(result.errors.title).toBeDefined();
    expect(result.errors.description).toBeDefined();
    expect(result.errors.imageUrl).toBeDefined();
    expect(result.errors.technologies).toBeDefined();
    expect(result.errors.githubUrl).toBeDefined();
    expect(result.errors.demoUrl).toBeDefined();
  });

  it("validates journey input", () => {
    const ok = validateJourneyInput({
      period: "2026",
      type: "Education",
      title: "HUIT University",
      subtitle: "Information Technology",
      description: "Studied software engineering and databases.",
      sortOrder: 1,
    });
    expect(ok.valid).toBe(true);

    const bad = validateJourneyInput({
      period: "",
      type: "",
      title: "X",
      subtitle: "",
      description: "Hi",
      sortOrder: 0,
    });
    expect(bad.valid).toBe(false);
    expect(bad.errors.period).toBeDefined();
    expect(bad.errors.type).toBeDefined();
    expect(bad.errors.title).toBeDefined();
    expect(bad.errors.description).toBeDefined();
  });

  it("validates tech stack input and reorder direction", () => {
    const ok = validateTechStackInput({
      category: "Frontend",
      name: "Angular",
      icon: "/icons/tech/angular.svg",
      sortOrder: 1,
    });
    expect(ok.valid).toBe(true);

    const bad = validateTechStackInput({
      category: "",
      name: "",
      icon: "javascript:void(0)",
      sortOrder: 0,
    });
    expect(bad.valid).toBe(false);
    expect(bad.errors.category).toBeDefined();
    expect(bad.errors.name).toBeDefined();
    expect(bad.errors.icon).toBeDefined();

    expect(isValidReorderDirection("up")).toBe(true);
    expect(isValidReorderDirection("down")).toBe(true);
    expect(isValidReorderDirection("left")).toBe(false);
  });
});

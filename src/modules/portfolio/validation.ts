import type { ApiFieldErrors } from "@/domain/api-error";

export interface ProjectInput {
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  technologies: string[];
  githubUrl: string;
  demoUrl: string;
  isFeatured: boolean;
  sortOrder: number;
}

export interface JourneyInput {
  period: string;
  type: string;
  title: string;
  subtitle: string;
  description: string;
  sortOrder: number;
}

export interface TechStackInput {
  category: string;
  name: string;
  icon: string;
  sortOrder: number;
}

export interface ValidationResult<T> {
  valid: boolean;
  sanitized: T;
  errors: ApiFieldErrors;
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isSafeMediaOrLinkUrl(value: string, allowRelativePath: boolean): boolean {
  if (!value) {
    return true;
  }
  if (allowRelativePath && value.startsWith("/") && !value.startsWith("//")) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function normalizeSortOrder(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.max(0, Math.trunc(value));
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.trunc(parsed));
    }
  }
  return 0;
}

function sanitizeTechnologies(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter((item) => item.length > 0);
  }
  if (typeof raw === "string") {
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
  return [];
}

export function validateProjectInput(raw: Record<string, unknown>): ValidationResult<ProjectInput> {
  const sanitized: ProjectInput = {
    slug: typeof raw.slug === "string" ? raw.slug.trim().toLowerCase() : "",
    title: typeof raw.title === "string" ? raw.title.trim() : "",
    description: typeof raw.description === "string" ? raw.description.trim() : "",
    imageUrl: typeof raw.imageUrl === "string" ? raw.imageUrl.trim() : "",
    technologies: sanitizeTechnologies(raw.technologies),
    githubUrl: typeof raw.githubUrl === "string" ? raw.githubUrl.trim() : "",
    demoUrl: typeof raw.demoUrl === "string" ? raw.demoUrl.trim() : "",
    isFeatured: Boolean(raw.isFeatured),
    sortOrder: normalizeSortOrder(raw.sortOrder),
  };

  const errors: ApiFieldErrors = {};

  if (
    sanitized.slug.length < 2 ||
    sanitized.slug.length > 120 ||
    !SLUG_PATTERN.test(sanitized.slug)
  ) {
    errors.slug = ["Slug must be 2–120 chars using lowercase letters, numbers, and hyphens."];
  }

  if (sanitized.title.length < 2 || sanitized.title.length > 160) {
    errors.title = ["Title must be between 2 and 160 characters."];
  }

  if (sanitized.description.length < 10 || sanitized.description.length > 2000) {
    errors.description = ["Description must be between 10 and 2000 characters."];
  }

  if (sanitized.imageUrl.length > 500 || !isSafeMediaOrLinkUrl(sanitized.imageUrl, true)) {
    errors.imageUrl = ["Image URL must be a valid http(s) URL or relative path starting with /."];
  }

  if (
    sanitized.technologies.length === 0 ||
    sanitized.technologies.length > 20 ||
    sanitized.technologies.some((tech) => tech.length > 50)
  ) {
    errors.technologies = ["Provide 1–20 technologies (max 50 characters each)."];
  }

  if (sanitized.githubUrl.length > 500 || !isSafeMediaOrLinkUrl(sanitized.githubUrl, false)) {
    errors.githubUrl = ["GitHub URL must be a valid http(s) URL."];
  }

  if (sanitized.demoUrl.length > 500 || !isSafeMediaOrLinkUrl(sanitized.demoUrl, false)) {
    errors.demoUrl = ["Demo URL must be a valid http(s) URL."];
  }

  return {
    valid: Object.keys(errors).length === 0,
    sanitized,
    errors,
  };
}

export function validateJourneyInput(raw: Record<string, unknown>): ValidationResult<JourneyInput> {
  const sanitized: JourneyInput = {
    period: typeof raw.period === "string" ? raw.period.trim() : "",
    type: typeof raw.type === "string" ? raw.type.trim() : "",
    title: typeof raw.title === "string" ? raw.title.trim() : "",
    subtitle: typeof raw.subtitle === "string" ? raw.subtitle.trim() : "",
    description: typeof raw.description === "string" ? raw.description.trim() : "",
    sortOrder: normalizeSortOrder(raw.sortOrder),
  };

  const errors: ApiFieldErrors = {};

  if (sanitized.period.length === 0 || sanitized.period.length > 60) {
    errors.period = ["Period is required (max 60 characters)."];
  }

  if (sanitized.type.length === 0 || sanitized.type.length > 80) {
    errors.type = ["Type is required (max 80 characters)."];
  }

  if (sanitized.title.length < 2 || sanitized.title.length > 160) {
    errors.title = ["Title must be between 2 and 160 characters."];
  }

  if (sanitized.subtitle.length > 200) {
    errors.subtitle = ["Subtitle must be at most 200 characters."];
  }

  if (sanitized.description.length < 5 || sanitized.description.length > 2000) {
    errors.description = ["Description must be between 5 and 2000 characters."];
  }

  return {
    valid: Object.keys(errors).length === 0,
    sanitized,
    errors,
  };
}

export function validateTechStackInput(
  raw: Record<string, unknown>,
): ValidationResult<TechStackInput> {
  const sanitized: TechStackInput = {
    category: typeof raw.category === "string" ? raw.category.trim() : "",
    name: typeof raw.name === "string" ? raw.name.trim() : "",
    icon: typeof raw.icon === "string" ? raw.icon.trim() : "",
    sortOrder: normalizeSortOrder(raw.sortOrder),
  };

  const errors: ApiFieldErrors = {};

  if (sanitized.category.length === 0 || sanitized.category.length > 60) {
    errors.category = ["Category is required (max 60 characters)."];
  }

  if (sanitized.name.length === 0 || sanitized.name.length > 80) {
    errors.name = ["Name is required (max 80 characters)."];
  }

  if (sanitized.icon.length > 500 || !isSafeMediaOrLinkUrl(sanitized.icon, true)) {
    errors.icon = ["Icon must be a valid http(s) URL or relative path starting with /."];
  }

  return {
    valid: Object.keys(errors).length === 0,
    sanitized,
    errors,
  };
}

export type ReorderDirection = "up" | "down";

export function isValidReorderDirection(value: unknown): value is ReorderDirection {
  return value === "up" || value === "down";
}

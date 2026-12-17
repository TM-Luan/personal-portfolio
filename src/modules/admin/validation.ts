import type { ApiFieldErrors } from "@/domain/api-error";
import type { ContactStatus } from "@/modules/contact/service.server";

export interface AdminLoginInput {
  username: string;
  password: string;
}

export interface AdminLoginValidationResult {
  valid: boolean;
  sanitized: AdminLoginInput;
  errors: ApiFieldErrors;
}

const VALID_CONTACT_STATUSES: readonly ContactStatus[] = ["Unread", "Read", "Archived"];

export function validateAdminLoginInput(input: AdminLoginInput): AdminLoginValidationResult {
  const sanitized: AdminLoginInput = {
    username: input.username.trim(),
    password: input.password,
  };
  const errors: ApiFieldErrors = {};

  if (sanitized.username.length === 0 || sanitized.username.length > 100) {
    errors.username = ["Username is required (max 100 characters)."];
  }

  if (sanitized.password.length === 0 || sanitized.password.length > 200) {
    errors.password = ["Password is required (max 200 characters)."];
  }

  return {
    valid: Object.keys(errors).length === 0,
    sanitized,
    errors,
  };
}

export function isValidContactStatus(value: unknown): value is ContactStatus {
  return typeof value === "string" && VALID_CONTACT_STATUSES.includes(value as ContactStatus);
}

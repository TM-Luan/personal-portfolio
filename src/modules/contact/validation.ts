import type { ApiFieldErrors } from "@/domain/api-error";

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  sanitized: ContactInput;
  errors: ApiFieldErrors;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
  messageMin: 10,
  messageMax: 5000,
} as const;

export function validateContactInput(input: ContactInput): ContactValidationResult {
  const sanitized: ContactInput = {
    name: input.name.trim(),
    email: input.email.trim(),
    message: input.message.trim(),
  };
  const errors: ApiFieldErrors = {};

  if (sanitized.name.length < CONTACT_LIMITS.nameMin || sanitized.name.length > CONTACT_LIMITS.nameMax) {
    errors.name = [
      `Name must be between ${CONTACT_LIMITS.nameMin} and ${CONTACT_LIMITS.nameMax} characters.`,
    ];
  }

  if (
    sanitized.email.length === 0 ||
    sanitized.email.length > CONTACT_LIMITS.emailMax ||
    !EMAIL_PATTERN.test(sanitized.email)
  ) {
    errors.email = [`Please enter a valid email address (max ${CONTACT_LIMITS.emailMax} chars).`];
  }

  if (
    sanitized.message.length < CONTACT_LIMITS.messageMin ||
    sanitized.message.length > CONTACT_LIMITS.messageMax
  ) {
    errors.message = [
      `Message must be between ${CONTACT_LIMITS.messageMin} and ${CONTACT_LIMITS.messageMax} characters.`,
    ];
  }

  return {
    valid: Object.keys(errors).length === 0,
    sanitized,
    errors,
  };
}

import type {
  AuthFormValues,
  AuthMode,
  AuthValidationErrors,
} from "@/types/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 8;

export function validateAuthForm(
  values: AuthFormValues,
  mode: AuthMode,
): AuthValidationErrors {
  const errors: Record<string, string> = {};

  if (mode === "signup") {
    if (!values.firstName.trim()) {
      errors.firstName = "Nama depan wajib diisi.";
    }
    if (!values.lastName.trim()) {
      errors.lastName = "Nama belakang wajib diisi.";
    }
  }

  if (!values.email.trim()) {
    errors.email = "Email wajib diisi.";
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Format email tidak valid.";
  }

  if (!values.password) {
    errors.password = "Password wajib diisi.";
  } else if (values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Minimal ${MIN_PASSWORD_LENGTH} karakter.`;
  }

  return errors;
}

export function hasValidationErrors(errors: AuthValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

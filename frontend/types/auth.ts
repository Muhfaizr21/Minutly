export type AuthMode = "login" | "signup";

export interface AuthStepItem {
  readonly stepNumber: number;
  readonly label: string;
}

export interface AuthFormValues {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly password: string;
}

export interface AuthValidationErrors {
  readonly firstName?: string;
  readonly lastName?: string;
  readonly email?: string;
  readonly password?: string;
}

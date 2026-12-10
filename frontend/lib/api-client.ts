const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ??
  "http://localhost:8080";

export interface ApiEnvelope<T> {
  readonly success: boolean;
  readonly message?: string;
  readonly data?: T;
  readonly error?: string;
}

export interface BackendHealthData {
  readonly databaseStatus: string;
  readonly plansCount: number;
  readonly workspacesCount: number;
  readonly usersCount: number;
  readonly serverTime: string;
}

export interface BackendUser {
  readonly id: string;
  readonly workspaceId: string;
  readonly workspaceName?: string;
  readonly name: string;
  readonly email: string;
  readonly role: string;
  readonly jobTitle: string;
  readonly timezone: string;
}

export interface AuthSessionData {
  readonly accessToken: string;
  readonly redirectTo: string;
  readonly user: BackendUser;
}

export interface BackendWorkspaceSummary {
  readonly id: string;
  readonly name: string;
  readonly planId: string;
  readonly quotaMinutesLimit: number;
  readonly quotaMinutesUsed: number;
  readonly status: string;
}

async function requestJson<T>(
  path: string,
  init?: RequestInit,
): Promise<ApiEnvelope<T>> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await response.json()) as ApiEnvelope<T>;
  return payload;
}

export async function checkBackendHealth(): Promise<
  ApiEnvelope<BackendHealthData>
> {
  return requestJson<BackendHealthData>("/api/health", {
    method: "GET",
    cache: "no-store",
  });
}

export async function fetchWorkspaceSummary(): Promise<
  ApiEnvelope<BackendWorkspaceSummary>
> {
  return requestJson<BackendWorkspaceSummary>("/api/workspace/summary", {
    method: "GET",
    cache: "no-store",
  });
}

export async function loginWithBackend(
  email: string,
  password: string,
): Promise<ApiEnvelope<AuthSessionData>> {
  return requestJson<AuthSessionData>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function registerWithBackend(payload: {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly password: string;
}): Promise<ApiEnvelope<AuthSessionData>> {
  return requestJson<AuthSessionData>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

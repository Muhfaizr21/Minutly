import type {
  CouponItem,
  ExpenseAllocationMetric,
  FinanceCashflowPoint,
  FinancePeriodKey,
  FinancialLedgerEntry,
  MarginDriverMetric,
  PaymentChannelMetric,
  PlanConfigItem,
  RevenueContributorPoint,
  TenantWorkspace,
  TransactionLogItem,
} from "@/types/superadmin";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ??
  "http://localhost:8080";

const TOKEN_STORAGE_KEY = "minutly_token";
const USER_STORAGE_KEY = "minutly_user";
const IMPERSONATION_TOKEN_KEY = "minutly_impersonation_token";

export interface ApiEnvelope<T> {
  readonly success: boolean;
  readonly message?: string;
  readonly data?: T;
  readonly error?: string;
}

export interface PaginationMeta {
  readonly page: number;
  readonly limit: number;
  readonly totalItems: number;
  readonly totalPages: number;
  readonly hasNext: boolean;
  readonly hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  readonly items: readonly T[];
  readonly pagination: PaginationMeta;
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

export interface AuthMeData {
  readonly user: BackendUser;
  readonly readOnly?: boolean;
  readonly impersonating?: boolean;
  readonly workspaceId?: string;
}

export interface BackendWorkspaceSummary {
  readonly id: string;
  readonly name: string;
  readonly planId: string;
  readonly quotaMinutesLimit: number;
  readonly quotaMinutesUsed: number;
  readonly status: string;
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getImpersonationToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(IMPERSONATION_TOKEN_KEY);
}

export function setImpersonationToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(IMPERSONATION_TOKEN_KEY, token);
}

export function clearImpersonationToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(IMPERSONATION_TOKEN_KEY);
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(USER_STORAGE_KEY);
  window.localStorage.removeItem(IMPERSONATION_TOKEN_KEY);
}

export function resolveBearerTokenForPath(path: string): string | null {
  if (path.startsWith("/api/user")) {
    return getImpersonationToken() ?? getAuthToken();
  }
  return getAuthToken();
}

export async function requestJson<T>(
  path: string,
  init?: RequestInit & { readonly explicitToken?: string | null },
): Promise<ApiEnvelope<T>> {
  const token =
    init?.explicitToken !== undefined
      ? init.explicitToken
      : resolveBearerTokenForPath(path);

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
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

export async function fetchAuthMe(
  explicitToken?: string | null,
): Promise<ApiEnvelope<AuthMeData>> {
  return requestJson<AuthMeData>("/api/auth/me", {
    method: "GET",
    cache: "no-store",
    explicitToken,
  });
}

export async function loginWithBackend(
  email: string,
  password: string,
): Promise<ApiEnvelope<AuthSessionData>> {
  return requestJson<AuthSessionData>("/api/auth/login", {
    method: "POST",
    explicitToken: null,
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
    explicitToken: null,
    body: JSON.stringify(payload),
  });
}

export async function fetchSuperadminWorkspaces(params?: {
  readonly page?: number;
  readonly limit?: number;
  readonly q?: string;
  readonly plan?: string;
}): Promise<ApiEnvelope<PaginatedResponse<TenantWorkspace>>> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  if (params?.plan && params.plan !== "Semua") qs.set("plan", params.plan);
  const query = qs.toString();
  return requestJson<PaginatedResponse<TenantWorkspace>>(
    `/api/superadmin/workspaces${query ? `?${query}` : ""}`,
    {
      method: "GET",
      cache: "no-store",
    },
  );
}

export async function adjustWorkspaceQuota(
  workspaceId: string,
  bonusMinutes: number,
  reason: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/workspaces/quota", {
    method: "POST",
    body: JSON.stringify({ workspaceId, bonusMinutes, reason }),
  });
}

export async function toggleWorkspaceSuspend(
  workspaceId: string,
): Promise<ApiEnvelope<{ readonly status: string }>> {
  return requestJson<{ readonly status: string }>(
    "/api/superadmin/workspaces/status",
    {
      method: "POST",
      body: JSON.stringify({ workspaceId }),
    },
  );
}

export interface MrrSeriesPoint {
  readonly month: string;
  readonly mrr: number;
  readonly cost: number;
}

export interface SuperadminPlansOverview {
  readonly plans: readonly PlanConfigItem[];
  readonly coupons: readonly CouponItem[];
  readonly mrrSeries: readonly MrrSeriesPoint[];
  readonly transactions: readonly TransactionLogItem[];
}

export async function fetchSuperadminPlansOverview(): Promise<
  ApiEnvelope<SuperadminPlansOverview>
> {
  return requestJson<SuperadminPlansOverview>("/api/superadmin/plans", {
    method: "GET",
    cache: "no-store",
  });
}

export async function increasePlanMinutes(
  planId: string,
  deltaMinutes: number,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/plans/minutes", {
    method: "POST",
    body: JSON.stringify({ planId, deltaMinutes }),
  });
}

export async function createSuperadminCoupon(
  code: string,
  discountPercent: number,
  maxUses = 200,
): Promise<ApiEnvelope<CouponItem>> {
  return requestJson<CouponItem>("/api/superadmin/plans/coupons", {
    method: "POST",
    body: JSON.stringify({ code, discountPercent, maxUses }),
  });
}

export async function toggleSuperadminCoupon(
  couponId: string,
): Promise<ApiEnvelope<{ readonly status: string }>> {
  return requestJson<{ readonly status: string }>(
    "/api/superadmin/plans/coupons/status",
    {
      method: "POST",
      body: JSON.stringify({ couponId }),
    },
  );
}

export interface SuperadminFinanceLedgerItem extends FinancialLedgerEntry {
  readonly shortCode?: string;
}

export interface SuperadminFinanceOverview {
  readonly period: FinancePeriodKey;
  readonly cashflowSeries: readonly FinanceCashflowPoint[];
  readonly contributors: readonly RevenueContributorPoint[];
  readonly paymentChannels: readonly PaymentChannelMetric[];
  readonly expenseAllocations: readonly ExpenseAllocationMetric[];
  readonly marginDrivers: readonly MarginDriverMetric[];
  readonly ledger: readonly SuperadminFinanceLedgerItem[];
  readonly ledgerPagination?: PaginationMeta;
  readonly totalRevenueIdr: number;
  readonly totalExpenseIdr: number;
  readonly totalNetIdr: number;
  readonly totalTaxIdr: number;
  readonly pendingTotalIdr: number;
  readonly pendingTotalJuta: number;
}

export async function fetchSuperadminFinanceOverview(
  period: FinancePeriodKey,
  params?: {
    readonly page?: number;
    readonly limit?: number;
    readonly type?: string;
    readonly q?: string;
  },
): Promise<ApiEnvelope<SuperadminFinanceOverview>> {
  const qs = new URLSearchParams({ period });
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.type && params.type !== "Semua") qs.set("type", params.type);
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  return requestJson<SuperadminFinanceOverview>(
    `/api/superadmin/finance?${qs.toString()}`,
    {
      method: "GET",
      cache: "no-store",
    },
  );
}

export async function createFinanceEntry(payload: {
  readonly entryType: FinancialLedgerEntry["entryType"];
  readonly workspaceOrVendor: string;
  readonly category: string;
  readonly paymentChannel: string;
  readonly grossAmountIdr: number;
  readonly notes: string;
}): Promise<ApiEnvelope<unknown>> {
  return requestJson<unknown>("/api/superadmin/finance/entries", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function verifyFinanceEntry(
  entryId: string,
): Promise<ApiEnvelope<null>> {
  return requestJson<null>("/api/superadmin/finance/verify", {
    method: "POST",
    body: JSON.stringify({ entryId }),
  });
}

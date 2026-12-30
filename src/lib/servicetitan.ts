// Server-only helper for the ServiceTitan API.
// Credentials live in Vercel environment variables, never in browser code.
//
// Required env vars:
//   ST_CLIENT_ID, ST_CLIENT_SECRET, ST_APP_KEY, ST_TENANT_ID
// For online booking:
//   ST_BOOKING_PROVIDER_ID   optional; otherwise the "Website" booking provider tag is found or created automatically
//   ST_DEFAULT_CAMPAIGN_ID   (campaign used for website bookings)
// Optional:
//   ST_ENV = "integration" to use ServiceTitan's test environment

const IS_INTEGRATION = process.env.ST_ENV === "integration";
const AUTH_URL = IS_INTEGRATION
  ? "https://auth-integration.servicetitan.io/connect/token"
  : "https://auth.servicetitan.io/connect/token";
const API_BASE = IS_INTEGRATION
  ? "https://api-integration.servicetitan.io"
  : "https://api.servicetitan.io";

function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

export function isServiceTitanConfigured(): boolean {
  return Boolean(
    env("ST_CLIENT_ID") && env("ST_CLIENT_SECRET") && env("ST_APP_KEY") && env("ST_TENANT_ID"),
  );
}

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
  const res = await fetch(AUTH_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: env("ST_CLIENT_ID"),
      client_secret: env("ST_CLIENT_SECRET"),
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`ServiceTitan auth failed (${res.status})`);
  const json = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: json.access_token, expiresAt: Date.now() + json.expires_in * 1000 };
  return json.access_token;
}

export async function stFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const url = `${API_BASE}${path.replace("{tenant}", env("ST_TENANT_ID"))}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "ST-App-Key": env("ST_APP_KEY"),
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`ServiceTitan ${init.method ?? "GET"} ${path} failed (${res.status}): ${text.slice(0, 300)}`);
  }
  return (text ? JSON.parse(text) : {}) as T;
}

/** Sends a file to ServiceTitan. The file only passes through; nothing is kept here. */
export async function stUpload(path: string, file: Blob, fileName: string): Promise<void> {
  const token = await getToken();
  const form = new FormData();
  form.append("file", file, fileName);
  const res = await fetch(`${API_BASE}${path.replace("{tenant}", env("ST_TENANT_ID"))}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "ST-App-Key": env("ST_APP_KEY") },
    body: form,
    cache: "no-store",
    signal: AbortSignal.timeout(40_000),
  });
  if (!res.ok) throw new Error(`ServiceTitan upload ${path} failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
}

// ---------- Bookings (Scheduling) ----------

export type BookingInput = {
  name: string;
  phone: string;
  email?: string;
  street: string;
  city: string;
  zip: string;
  summary: string;
  isFirstTimeClient: boolean;
  campaignId?: number;
  startUtc?: string; // ISO date-time of the requested arrival window start
  priority?: "Low" | "Normal" | "High" | "Urgent";
};

// Finds the "Website" booking provider tag, creating it if needed, unless
// ST_BOOKING_PROVIDER_ID is set. Cached for the life of the server instance.
let cachedProviderId: string | null = null;
const PROVIDER_TAG_NAME = "Website";

async function getBookingProviderId(): Promise<string> {
  const fromEnv = env("ST_BOOKING_PROVIDER_ID");
  if (fromEnv) return fromEnv;
  if (cachedProviderId) return cachedProviderId;
  type Tag = { id: number; tagName?: string; name?: string };
  const list = await stFetch<{ data?: Tag[] }>(
    `/crm/v2/tenant/{tenant}/booking-provider-tags?name=${encodeURIComponent(PROVIDER_TAG_NAME)}&pageSize=50`,
  );
  const match = (list.data ?? []).find(
    (t) => (t.tagName ?? t.name ?? "").trim().toLowerCase() === PROVIDER_TAG_NAME.toLowerCase(),
  );
  if (match) {
    cachedProviderId = String(match.id);
    return cachedProviderId;
  }
  const created = await stFetch<{ id: number }>(`/crm/v2/tenant/{tenant}/booking-provider-tags`, {
    method: "POST",
    body: JSON.stringify({ tagName: PROVIDER_TAG_NAME, description: "Online bookings from earlybirdselectric.com" }),
  });
  cachedProviderId = String(created.id);
  console.log("[servicetitan] created Website booking provider tag", cachedProviderId);
  return cachedProviderId;
}

export async function createBooking(input: BookingInput): Promise<{ id: number }> {
  const providerId = await getBookingProviderId();

  const contacts: { type: string; value: string }[] = [{ type: "MobilePhone", value: input.phone }];
  if (input.email) contacts.push({ type: "Email", value: input.email });

  const body: Record<string, unknown> = {
    source: "earlybirdselectric.com",
    name: input.name,
    summary: input.summary,
    isFirstTimeClient: input.isFirstTimeClient,
    externalId: `web-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    customerType: "Residential",
    priority: input.priority ?? "Normal",
    address: { street: input.street, city: input.city, state: "OK", zip: input.zip, country: "USA" },
    contacts,
  };
  if (input.campaignId) body.campaignId = input.campaignId;
  if (input.startUtc) body.start = input.startUtc;

  return stFetch<{ id: number }>(`/crm/v2/tenant/{tenant}/booking-provider/${providerId}/bookings`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

// ---------- Jobs + customers (for review texts) ----------

export type StJob = {
  id: number;
  customerId: number;
  businessUnitId: number;
  completedOn: string | null;
  noCharge: boolean;
  total: number;
};

export async function listCompletedJobs(sinceIso: string, untilIso: string): Promise<StJob[]> {
  const jobs: StJob[] = [];
  for (let page = 1; page <= 10; page++) {
    const qs = new URLSearchParams({
      jobStatus: "Completed",
      completedOnOrAfter: sinceIso,
      completedBefore: untilIso,
      page: String(page),
      pageSize: "100",
    });
    const res = await stFetch<{ data: StJob[]; hasMore: boolean }>(`/jpm/v2/tenant/{tenant}/jobs?${qs}`);
    jobs.push(...res.data);
    if (!res.hasMore) break;
  }
  return jobs;
}

export async function getCustomerName(customerId: number): Promise<string> {
  const c = await stFetch<{ name: string }>(`/crm/v2/tenant/{tenant}/customers/${customerId}`);
  return c.name ?? "";
}

export async function getCustomerMobile(customerId: number): Promise<string | null> {
  const res = await stFetch<{ data: { type: string; value: string }[] }>(
    `/crm/v2/tenant/{tenant}/customers/${customerId}/contacts`,
  );
  const mobile = res.data.find((c) => c.type === "MobilePhone");
  return mobile?.value ?? null;
}

export async function getCustomerEmail(customerId: number): Promise<string | null> {
  const res = await stFetch<{ data: { type: string; value: string }[] }>(
    `/crm/v2/tenant/{tenant}/customers/${customerId}/contacts`,
  );
  const email = res.data.find((c) => c.type === "Email" && /.+@.+\..+/.test(c.value));
  return email?.value.trim() ?? null;
}


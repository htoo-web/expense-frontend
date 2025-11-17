// Simple API wrapper for the frontend to talk to the backend
// CHANGED: support relative URLs by default; use NEXT_PUBLIC_API_URL when set
// NEW: fallback to localhost:4000 when running on localhost and env isn't set
const DEFAULT_API_BASE =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:4000"
    : "";
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_BASE || "").replace(/\/+$/, "");
const buildUrl = (path: string) => (API_BASE ? `${API_BASE}${path}` : path);

// NEW: debug the resolved base URL so we know where fetch goes
if (!API_BASE) {
  console.warn("[api] NEXT_PUBLIC_API_URL not set — using relative URLs (will call Next app, not backend).");
} else {
  console.debug("[api] using API_BASE:", API_BASE);
}

// Optional: token support (e.g., if you later add auth)
// Reads NEXT_PUBLIC_API_TOKEN or window.localStorage('apiToken')
function buildHeaders() {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const envToken = process.env.NEXT_PUBLIC_API_TOKEN;
  const lsToken = typeof window !== "undefined" ? window.localStorage.getItem("apiToken") : null;
  const token = lsToken || envToken;
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

// NEW: try Clerk token with (1) no template, (2) env-defined template, (3) "default"
async function getClerkTokenFromBrowser(): Promise<string | null> {
  const clerk = (typeof window !== "undefined" ? (window as any).Clerk : null);
  const template = process.env.NEXT_PUBLIC_CLERK_JWT_TEMPLATE || null;
  if (!clerk?.session) {
    console.warn("[api] Clerk session not available in browser");
    return null;
  }

  // Try without template first (works if you set a default template in Clerk)
  try {
    const tNoTpl = await clerk.session.getToken().catch(() => null);
    if (tNoTpl) {
      console.debug("[api] Clerk token acquired (no template)");
      return tNoTpl;
    }
  } catch (e) {
    console.warn("[api] Clerk getToken() without template failed:", e);
  }

  // Try env-specified template (recommended)
  if (template) {
    try {
      const tEnv = await clerk.session.getToken({ template }).catch(() => null);
      if (tEnv) {
        console.debug("[api] Clerk token acquired (template:", template, ")");
        return tEnv;
      }
    } catch (e) {
      console.warn(`[api] Clerk getToken({ template: "${template}" }) failed:`, e);
    }
  }

  // Fallback to "default" template name
  try {
    const tDefault = await clerk.session.getToken({ template: "default" }).catch(() => null);
    if (tDefault) {
      console.debug("[api] Clerk token acquired (template: default)");
      return tDefault;
    }
  } catch (e) {
    console.warn('[api] Clerk getToken({ template: "default" }) failed:', e);
  }

  console.warn("[api] Clerk token not acquired via browser SDK");
  return null;
}

// NEW: resolve Clerk token from window.Clerk when localStorage/env are not populated yet
async function resolveToken(): Promise<string | null> {
  const envToken = process.env.NEXT_PUBLIC_API_TOKEN || null;
  const lsToken = typeof window !== "undefined" ? window.localStorage.getItem("apiToken") : null;
  if (lsToken) return lsToken;

  const browserToken = await getClerkTokenFromBrowser();
  if (browserToken) {
    // cache for subsequent requests
    if (typeof window !== "undefined") window.localStorage.setItem("apiToken", browserToken);
    return browserToken;
  }

  return envToken;
}

// NEW: async headers builder to ensure token is present before the request
async function buildHeadersAsync(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = await resolveToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
    console.debug("[api] Authorization attached");
  } else {
    console.warn("[api] no Authorization token available");
  }
  return headers;
}

// Normalize Decimal amounts from backend into numbers for UI
function normalizeTransaction(t: any) {
  const amount = typeof t.amount === "string" ? parseFloat(t.amount) : Number(t.amount);
  return {
    id: t.id,
    date: new Date(t.date).toISOString().slice(0, 10), // keep YYYY-MM-DD
    type: t.type,
    category: t.category,
    description: t.description ?? "",
    amount,
  };
}

export async function getTransactions(): Promise<any[]> {
  try {
    const url = buildUrl("/api/transactions");
    console.debug("[api] GET", url);
    const res = await fetch(url, {
      method: "GET",
      headers: await buildHeadersAsync(), // CHANGED: await token
      cache: "no-store",
    });
    if (!res.ok) {
      let detail = "";
      try { detail = await res.text(); } catch {}
      throw new Error(`Failed to fetch transactions: ${res.status} ${detail}`.trim());
    }
    const data = await res.json();
    return Array.isArray(data) ? data.map(normalizeTransaction) : [];
  } catch (err) {
    console.warn("getTransactions error:", err);
    return []; // graceful fallback
  }
}

export async function createTransaction(payload: {
  type: "income" | "expense";
  date: string;
  category: string;
  description?: string;
  amount: number;
}): Promise<any> {
  const url = buildUrl("/api/transactions");
  console.debug("[api] POST", url, payload);
  const res = await fetch(url, {
    method: "POST",
    headers: await buildHeadersAsync(), // CHANGED: await token
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let detail = "";
    try { detail = await res.text(); } catch {}
    throw new Error(`Failed to create transaction: ${res.status} ${detail}`.trim());
  }
  const created = await res.json();
  return normalizeTransaction(created);
}

export async function getCategories(type: "income" | "expense"): Promise<string[]> {
  try {
    const url = buildUrl(`/api/categories?type=${type}`);
    console.debug("[api] GET", url);
    const res = await fetch(url, {
      method: "GET",
      headers: await buildHeadersAsync(), // CHANGED: await token
      cache: "no-store",
    });
    if (!res.ok) {
      console.warn(`Failed to fetch ${type} categories: ${res.status}`);
      return [];
    }
    const cats = await res.json();
    if (!Array.isArray(cats)) return [];
    return cats.map((c: any) => c.name).filter(Boolean);
  } catch (err) {
    console.warn(`getCategories(${type}) error:`, err);
    return [];
  }
}
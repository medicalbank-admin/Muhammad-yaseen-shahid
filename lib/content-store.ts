const configuredUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
// Accept the Supabase Project URL only. If someone pasted the REST endpoint,
// remove its suffix here so requests never become /rest/v1/rest/v1/...
const base = configuredUrl?.replace(/\/rest\/v1$/i, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
export const collections = {
  works: "literary_works",
  books: "books",
  journal: "journal_entries",
} as const;
export type Collection = keyof typeof collections;
export function isCollection(value: string): value is Collection {
  return Object.prototype.hasOwnProperty.call(collections, value);
}
export async function contentRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!base || !key) throw new Error("Supabase is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  const cleanPath = path.replace(/^\/+/, "");
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  headers.set("Authorization", `Bearer ${key}`);
  headers.set("Content-Type", "application/json");
  headers.set("Prefer", "return=representation");
  const response = await fetch(`${base}/rest/v1/${cleanPath}`, { ...init, cache: "no-store", headers });
  const raw = await response.text();
  if (!response.ok) throw new Error(`Database request failed (${response.status}): ${raw.slice(0, 300)}`);
  return (raw ? JSON.parse(raw) : null) as T;
}
export function isDatabaseConfigured() { return Boolean(base && key); }

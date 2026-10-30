import "server-only";

export function getApiBaseUrl() {
  const value = process.env.API_BASE_URL?.trim();
  if (!value) throw new Error("API_BASE_URL is not configured");
  const url = new URL(value);
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Invalid API_BASE_URL protocol");
  return value.replace(/\/+$/, "");
}

export async function getApiData<T>(path: string): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}/api/v1${path}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`API request failed: ${response.status}`);
  const body = await response.json();
  if (!body || body.data === undefined || body.data === null) throw new Error("API response is missing data");
  return body.data as T;
}

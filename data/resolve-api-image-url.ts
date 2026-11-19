import "server-only";

export function resolveApiImageUrl(value: string | null | undefined) {
  const source = value?.trim();
  if (!source) return null;

  const cdn = requireCdnUrl();

  const fileKey = parseFileKey(source);
  return `${cdn.replace(/\/+$/, "")}/${fileKey.replace(/^\/+/, "")}`;
}

function requireCdnUrl() {
  const cdn = process.env.CDN_URL?.trim();
  if (!cdn) throw new Error("CDN_URL is required");
  return cdn;
}

function assertHttpUrl(url: URL) {
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Invalid image URL protocol");
  }
}

function parseFileKey(source: string) {
  if (!URL.canParse(source)) return source.split(/[?#]/, 1)[0];

  const url = new URL(source);
  assertHttpUrl(url);
  return url.pathname;
}

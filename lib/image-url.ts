function preprocessFileKey(key: string) {
  return key.replace("/api/images", "");
}

export function resolveImageUrl(
  value: string | null | undefined,
  options: { cdn?: string; preprocess: boolean; getFallbackBase: () => string },
) {
  const source = value?.trim();
  if (!source) return null;

  const cdn = options.cdn?.trim();
  const url = new URL(source, cdn ? "https://image-key.invalid/" : `${options.getFallbackBase()}/`);
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Invalid image URL protocol");
  }
  if (!cdn) return url.href;

  const key = options.preprocess
    ? preprocessFileKey(url.pathname)
    : url.pathname;
  return `${cdn.replace(/\/+$/, "")}/${key.replace(/^\/+/, "")}`;
}

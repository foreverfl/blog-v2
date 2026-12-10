export const PAGE_SIZE = 100;

/**
 * Builds the path of one page of a tab's ranking, without the api base.
 *
 * @param page - { offset: rows already loaded, tab: "overall" (default) | "trending-daily" | "trending-monthly", kind: "ai-llm" or "" / undefined for every kind, lang: "Rust" or "" / undefined for every language }
 * @returns e.g. "/github/overall?limit=100&offset=200&kind=ai-llm&lang=Rust", "/github/trending?since=daily&limit=100&offset=0"
 */
export function listUrl({
  offset,
  tab = "overall",
  kind,
  lang,
}: {
  offset: number;
  tab?: string;
  kind?: string;
  lang?: string;
}): string {
  let path = `/github/overall?limit=${PAGE_SIZE}&offset=${offset}`;
  if (tab.startsWith("trending-")) {
    const since = tab.slice("trending-".length);
    path = `/github/trending?since=${since}&limit=${PAGE_SIZE}&offset=${offset}`;
  }
  if (kind) path += `&kind=${encodeURIComponent(kind)}`;
  if (lang) path += `&lang=${encodeURIComponent(lang)}`;
  return path;
}

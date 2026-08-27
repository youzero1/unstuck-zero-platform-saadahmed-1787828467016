/**
 * Server-only helpers for publishing a built app to Cloud storage.
 * Published sites are static files served back through /s/<slug>.
 */

export const SITES_BUCKET = "published-sites";

const RESERVED_SLUGS = new Set(["new", "admin", "api", "app", "s", "www", "explore"]);

export function slugify(input: string): string {
  const base = (input || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return base || "app";
}

function randomSuffix(): string {
  return Math.random().toString(36).slice(2, 7);
}

/**
 * Returns a slug that is not taken by another project.
 */
export async function getUniqueSlug(
  admin: { from: (table: string) => any },
  desired: string,
  projectId: string,
): Promise<string> {
  const base = slugify(desired);
  let candidate = RESERVED_SLUGS.has(base) ? `${base}-${randomSuffix()}` : base;

  for (let attempt = 0; attempt < 12; attempt++) {
    const { data } = await admin
      .from("projects")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle();

    if (!data || data.id === projectId) return candidate;
    candidate = `${base}-${randomSuffix()}`;
  }

  return `${base}-${Date.now().toString(36)}`;
}

const MIME_BY_EXT: Record<string, string> = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  mjs: "text/javascript; charset=utf-8",
  json: "application/json; charset=utf-8",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  ico: "image/x-icon",
  txt: "text/plain; charset=utf-8",
  woff: "font/woff",
  woff2: "font/woff2",
};

export function contentTypeFor(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() || "";
  return MIME_BY_EXT[ext] || "application/octet-stream";
}

/**
 * Strips leading slashes and blocks path traversal.
 */
export function safeStoragePath(path: string): string | null {
  const clean = path.replace(/^\/+/, "").trim();
  if (!clean) return null;
  if (clean.includes("..")) return null;
  if (clean.length > 300) return null;
  return clean;
}

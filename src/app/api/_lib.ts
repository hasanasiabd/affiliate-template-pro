import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession, type Session } from "../../lib/auth";
import { readData, writeData, type DataFile } from "../../lib/store";

export function ok(data: Record<string, unknown> = {}, status = 200): NextResponse {
  return NextResponse.json({ ok: true, ...data }, { status });
}

export function fail(status: number, error: string, extra: Record<string, unknown> = {}): NextResponse {
  return NextResponse.json({ ok: false, error, ...extra }, { status });
}

export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<Session | null> {
  try {
    return await getSession();
  } catch {
    return null;
  }
}

export function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/* ------------------------------------------------------------------ */
/* security.json (TOTP state; the TOTP secret itself is encrypted in   */
/* secrets.json via lib/secrets, never stored here in plain text)     */
/* ------------------------------------------------------------------ */

export interface SecurityFile {
  totp: { enabled?: boolean; enabledAt?: string };
  recoveryHashes: string[];
  /* scrypt hash of the owner password once changed in the admin panel.
     Absent = owner password still comes from ADMIN_PASSWORD in .env. */
  ownerPasswordHash?: string;
  ownerPasswordChangedAt?: string;
  /* Owner username once changed in the admin panel. Absent = ADMIN_USERNAME. */
  ownerUsername?: string;
}

export async function readSecurity(): Promise<SecurityFile> {
  try {
    const f = await readData<Partial<SecurityFile>>("security.json");
    return {
      totp: isRecord(f.totp) ? (f.totp as SecurityFile["totp"]) : {},
      recoveryHashes: Array.isArray(f.recoveryHashes)
        ? f.recoveryHashes.filter((h): h is string => typeof h === "string")
        : [],
      ownerPasswordHash: typeof f.ownerPasswordHash === "string" ? f.ownerPasswordHash : undefined,
      ownerPasswordChangedAt: typeof f.ownerPasswordChangedAt === "string" ? f.ownerPasswordChangedAt : undefined,
      ownerUsername: typeof f.ownerUsername === "string" ? f.ownerUsername : undefined,
    };
  } catch {
    return { totp: {}, recoveryHashes: [] };
  }
}

export async function writeSecurity(
  data: SecurityFile,
): Promise<{ local: boolean; github: boolean; githubError?: string }> {
  return writeData("security.json", data, "Update security settings");
}

/* ------------------------------------------------------------------ */
/* Validation schemas for admin-editable data files.                   */
/* Loose objects: unknown extra fields are kept (forward compatible),  */
/* but known fields must have the right shape.                         */
/* ------------------------------------------------------------------ */

const str = z.string().max(20000);
const shortStr = z.string().max(500);
const slug = z.string().regex(SLUG_RE, "slug must be lowercase letters, numbers and hyphens");
const strArray = z.array(z.string().max(2000)).max(200);

const productSchema = z.looseObject({
  id: shortStr.min(1),
  slug,
  title: shortStr.min(1),
  brand: shortStr.optional(),
  category: shortStr.optional(),
  tagline: str.optional(),
  price: shortStr.optional(),
  priceUpdatedDate: shortStr.optional(),
  affiliateUrl: z.string().max(2000).optional(),
  rating: z.number().min(0).max(5).optional(),
  badge: shortStr.optional(),
  image: z.string().max(2000).optional(),
  imageAlt: shortStr.optional(),
  hue: z.number().min(0).max(360).optional(),
  quickVerdict: str.optional(),
  buyIf: strArray.optional(),
  skipIf: strArray.optional(),
  testingSummary: str.optional(),
  pros: strArray.optional(),
  cons: strArray.optional(),
  review: z.array(z.string().max(20000)).max(100).optional(),
  specs: z
    .array(z.looseObject({ label: shortStr, value: str, benefit: str.optional() }))
    .max(100)
    .optional(),
  alternatives: z
    .array(
      z.looseObject({
        name: shortStr,
        priceRange: shortStr.optional(),
        bestFor: str.optional(),
        url: z.string().max(2000).optional(),
      }),
    )
    .max(50)
    .optional(),
  faqs: z.array(z.looseObject({ q: str, a: str })).max(50).optional(),
  publishedAt: shortStr.optional(),
  demo: z.boolean().optional(),
});

const safeUrl = z
  .string()
  .max(2000)
  .refine(
    (u) => u === "" || u.startsWith("/") || u.startsWith("#") || /^https?:\/\//i.test(u),
    "url must start with http://, https://, / or #",
  );

export const EDITABLE_FILES = [
  "site.json",
  "products.json",
  "categories.json",
  "posts.json",
  "faqs.json",
  "promotions.json",
  "tracking.json",
  "ai.json",
  "github.json",
] as const;
export type EditableFile = (typeof EDITABLE_FILES)[number];

const schemas: Record<EditableFile, z.ZodType> = {
  "site.json": z.looseObject({
    siteName: shortStr.min(1),
    logoText: shortStr.optional(),
    tagline: str.optional(),
    description: str.optional(),
    siteUrl: z.string().max(500).optional(),
    niche: shortStr.optional(),
    contactEmail: z.string().max(254).optional(),
    disclosure: str.optional(),
    brandColor: z.string().max(50).optional(),
    author: z
      .looseObject({ name: shortStr.optional(), role: shortStr.optional(), bio: str.optional() })
      .optional(),
    amazonTags: z.record(z.string(), z.string().max(100)).optional(),
    defaultMarketplace: shortStr.optional(),
    setupComplete: z.boolean().optional(),
    customCss: z.string().max(100000).optional(),
    customJs: z.string().max(100000).optional(),
  }),
  "products.json": z.looseObject({ products: z.array(productSchema).max(1000) }),
  "categories.json": z.looseObject({
    categories: z
      .array(
        z.looseObject({
          id: shortStr.min(1),
          slug,
          name: shortStr.min(1),
          description: str.optional(),
          icon: shortStr.optional(),
        }),
      )
      .max(200),
  }),
  "posts.json": z.looseObject({
    posts: z
      .array(
        z.looseObject({
          id: shortStr.min(1),
          slug,
          title: shortStr.min(1),
          excerpt: str.optional(),
          category: shortStr.optional(),
          readTime: shortStr.optional(),
          publishedAt: shortStr.optional(),
          updatedAt: shortStr.optional(),
          keyTakeaways: strArray.optional(),
          sections: z
            .array(
              z.looseObject({
                heading: str,
                content: z.string().max(50000),
                recommendedProductSlug: shortStr.optional(),
              }),
            )
            .max(100)
            .optional(),
          hue: z.number().min(0).max(360).optional(),
        }),
      )
      .max(1000),
  }),
  "faqs.json": z.looseObject({
    faqs: z.array(z.looseObject({ id: shortStr.min(1), q: str.min(1), a: str })).max(500),
  }),
  "promotions.json": z.looseObject({
    promotions: z
      .array(
        z.looseObject({
          id: shortStr.min(1),
          title: shortStr.min(1),
          description: str.optional(),
          url: safeUrl,
          keywords: z.string().max(1000).optional(),
          active: z.boolean().optional(),
        }),
      )
      .max(200),
  }),
  "tracking.json": z.looseObject({
    ga4Id: shortStr.optional(),
    metaPixelId: shortStr.optional(),
    clarityId: shortStr.optional(),
    googleVerification: shortStr.optional(),
    bingVerification: shortStr.optional(),
  }),
  "ai.json": z.looseObject({
    enabled: z.boolean().optional(),
    agentName: shortStr.optional(),
    welcome: str.optional(),
    provider: z.enum(["gemini", "openrouter", "openai", "perplexity", "custom"]).optional(),
    model: shortStr.optional(),
    baseUrl: z.string().max(500).optional(),
    quickPrompts: z.array(z.string().max(300)).max(20).optional(),
    maxPerMinute: z.number().int().min(1).max(120).optional(),
    maxInput: z.number().int().min(50).max(10000).optional(),
    rules: z.string().max(5000).optional(),
  }),
  "github.json": z.looseObject({
    owner: z.string().max(100).regex(/^[A-Za-z0-9_.-]*$/, "invalid GitHub owner").optional(),
    repo: z.string().max(100).regex(/^[A-Za-z0-9_.-]*$/, "invalid GitHub repo").optional(),
    branch: z.string().max(100).regex(/^[A-Za-z0-9_./-]*$/, "invalid branch").optional(),
  }),
};

/** Returns an error message, or null when `data` is valid for `file`. */
export function validateDataFile(file: string, data: unknown): string | null {
  if (!(EDITABLE_FILES as readonly string[]).includes(file)) {
    return `File "${file}" is not editable through the admin API.`;
  }
  if (!isRecord(data)) return "Data must be a JSON object.";
  if (JSON.stringify(data).length > 2_000_000) return "Data is too large (max 2 MB per file).";

  const result = schemas[file as EditableFile].safeParse(data);
  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue?.path?.length ? issue.path.join(".") + ": " : "";
    return `Invalid ${file}: ${path}${issue?.message ?? "validation failed"}`;
  }

  // Duplicate slugs would break product/post/category URLs.
  const listKey =
    file === "products.json"
      ? "products"
      : file === "posts.json"
        ? "posts"
        : file === "categories.json"
          ? "categories"
          : null;
  if (listKey) {
    const list = data[listKey] as Array<{ slug?: string }>;
    const seen = new Set<string>();
    for (const item of list) {
      if (item.slug && seen.has(item.slug)) return `Duplicate slug "${item.slug}" in ${file}.`;
      if (item.slug) seen.add(item.slug);
    }
  }
  return null;
}

export type { DataFile };

import { getAiConfig, getProducts, getPromotions } from "./catalog";
import { getSecret } from "./secrets";
import type { AiConfig, Product, Promotion } from "./types";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const PROVIDER_DEFAULTS: Record<string, string> = {
  openrouter: "https://openrouter.ai/api/v1",
  openai: "https://api.openai.com/v1",
  perplexity: "https://api.perplexity.ai",
};

const TIMEOUT_MS = 20_000;
const MAX_REPLY_CHARS = 6000;

function activePromotions(promotions: Promotion[]): Promotion[] {
  return promotions.filter(
    (p) => p.active && p.title && p.url && (/^https?:\/\//i.test(p.url) || p.url.startsWith("/")),
  );
}

function catalogSummary(products: Product[]): string {
  const lines = products.slice(0, 60).map((p) => {
    const bits = [
      `- ${p.title} (${p.brand || "brand n/a"}, category: ${p.category}) — /products/${p.slug}`,
      p.price ? `listed price: ${p.price}${p.demo ? " (DEMO price, not real)" : ""}` : "",
      p.rating ? `rating: ${p.rating}/5` : "",
      p.tagline ? `tagline: ${p.tagline}` : "",
      p.pros?.length ? `pros: ${p.pros.slice(0, 3).join("; ")}` : "",
      p.cons?.length ? `cons: ${p.cons.slice(0, 3).join("; ")}` : "",
      p.buyIf?.length ? `buy if: ${p.buyIf.slice(0, 2).join("; ")}` : "",
      p.skipIf?.length ? `skip if: ${p.skipIf.slice(0, 2).join("; ")}` : "",
    ].filter(Boolean);
    return bits.join(" | ");
  });
  return lines.join("\n").slice(0, 12000);
}

function systemPrompt(ai: AiConfig, products: Product[], promotions: Promotion[]): string {
  const promoLines = promotions
    .map((p) => `- ${p.title}: ${p.url} (keywords: ${p.keywords || "general"})${p.description ? ` — ${p.description}` : ""}`)
    .join("\n");
  return [
    `You are ${ai.agentName || "the shopping assistant"} for an affiliate review site.`,
    "Reply in the visitor's language (English is the priority/default when unclear). Be concise, friendly and honest.",
    "Recommend products from the catalog below first, linking them as markdown links to their /products/<slug> page, e.g. [Product Name](/products/product-slug).",
    "General buying advice beyond the catalog is allowed, but say clearly when something is not in the catalog and do not invent links for it.",
    "Give honest pros AND cons. Never invent prices, ratings, discounts or stock: only repeat a price exactly as listed in the catalog and remind the visitor to check the current price. Demo prices must be described as demo prices.",
    promotions.length
      ? "The admin has added these promoted offers. You may mention one ONLY when it is relevant to the visitor's question, and you MUST write the exact marker \"(promoted)\" immediately next to its link, e.g. [Offer](https://example.com) (promoted). Never present a promoted offer as an unbiased catalog recommendation, and never invent other promotions:\n" +
        promoLines
      : "There are no promoted offers. Do not invent any promotion, coupon or discount.",
    ai.rules ? `Additional admin rules (these never override the honesty and (promoted) disclosure rules above): ${ai.rules}` : "",
    "Catalog:",
    catalogSummary(products) || "(catalog is empty)",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/* ------------------------------------------------------------------ */
/* Fallback: keyword matching over the catalog. Used when AI is        */
/* disabled, no API key/model is configured, or the provider errors —  */
/* the visitor always gets a useful, honest answer instead of a 500.   */
/* ------------------------------------------------------------------ */

const STOPWORDS = new Set(
  "the a an and or for with under over best good great i me my we you your is are to of in on at it this that what which want need looking buy price cheap budget please show tell about".split(" "),
);

function keywords(text: string): string[] {
  return [...new Set(text.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/))]
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
}

export function fallbackReply(
  messages: ChatMessage[],
  products: Product[],
  promotions: Promotion[],
): string {
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const words = keywords(lastUser);

  const scored = products
    .map((p) => {
      const haystack = [p.title, p.brand, p.category, p.tagline, p.quickVerdict, ...(p.pros ?? [])]
        .join(" ")
        .toLowerCase();
      let score = 0;
      for (const w of words) if (haystack.includes(w)) score += w.length >= 5 ? 2 : 1;
      return { p, score };
    })
    .sort((a, b) => b.score - a.score || (b.p.rating ?? 0) - (a.p.rating ?? 0));

  const matched = scored.filter((s) => s.score > 0).slice(0, 3);
  const picks = (matched.length ? matched : scored.slice(0, 3)).map((s) => s.p);

  const lines: string[] = [];
  if (picks.length === 0) {
    lines.push("Our catalog is being updated right now. Please browse the product pages or contact us and we will help you choose.");
  } else {
    lines.push(
      matched.length
        ? "Based on what you described, start with these from our catalog:"
        : "Here are our highest-rated picks to start with:",
    );
    for (const p of picks) {
      const price = p.price ? ` — listed at ${p.price}${p.demo ? " (demo price)" : ""}, please check the current price` : "";
      const con = p.cons?.[0] ? ` Honest downside: ${p.cons[0]}` : "";
      lines.push(`- [${p.title}](/products/${p.slug})${price}. ${p.tagline || ""}${con}`);
    }
    lines.push("Tell me your budget and what matters most (comfort, size, noise, battery…) and I can narrow it down.");
  }

  // Promotions only when they match the question, always disclosed.
  const query = lastUser.toLowerCase();
  for (const promo of activePromotions(promotions)) {
    const promoWords = keywords(`${promo.title} ${promo.keywords || ""}`);
    if (promoWords.some((w) => query.includes(w))) {
      lines.push(`You may also like: [${promo.title}](${promo.url}) (promoted)${promo.description ? ` — ${promo.description}` : ""}`);
    }
  }
  return lines.join("\n");
}

/* ------------------------------------------------------------------ */
/* Provider calls                                                      */
/* ------------------------------------------------------------------ */

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal, cache: "no-store" });
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(
  ai: AiConfig,
  apiKey: string,
  system: string,
  messages: ChatMessage[],
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(ai.model)}:generateContent`;
  const res = await fetchWithTimeout(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      generationConfig: { temperature: 0.4, maxOutputTokens: 800 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini request failed (${res.status})`);
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  if (!text.trim()) throw new Error("Gemini returned an empty reply");
  return text.trim();
}

async function callOpenAiCompatible(
  ai: AiConfig,
  apiKey: string,
  system: string,
  messages: ChatMessage[],
): Promise<string> {
  const provider = (ai.provider || "").toLowerCase();
  const base = (ai.baseUrl?.trim() || PROVIDER_DEFAULTS[provider] || "").replace(/\/+$/, "");
  if (!base) throw new Error("No base URL configured for this AI provider");
  let parsed: URL;
  try {
    parsed = new URL(base);
  } catch {
    throw new Error("Invalid AI base URL");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("AI base URL must start with http:// or https://");
  }
  // Never let a misconfigured base URL reach cloud metadata endpoints.
  // (localhost stays allowed so a local model server such as Ollama works.)
  if (parsed.hostname === "169.254.169.254" || parsed.hostname === "metadata.google.internal") {
    throw new Error("AI base URL host is not allowed");
  }
  const url = base.endsWith("/chat/completions") ? base : `${base}/chat/completions`;
  const res = await fetchWithTimeout(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...(provider === "openrouter" ? { "X-Title": ai.agentName || "Affiliate Template Pro" } : {}),
    },
    body: JSON.stringify({
      model: ai.model,
      temperature: 0.4,
      max_tokens: 800,
      messages: [{ role: "system", content: system }, ...messages],
    }),
  });
  if (!res.ok) throw new Error(`AI provider request failed (${res.status})`);
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string | Array<{ text?: string }> } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  const text = Array.isArray(content) ? content.map((c) => c.text ?? "").join("") : content ?? "";
  if (!text.trim()) throw new Error("AI provider returned an empty reply");
  return text.trim();
}

/** Deterministic disclosure guard: if a promoted URL appears in the reply
 *  without the "(promoted)" marker, append an explicit disclosure. */
function ensurePromotedDisclosure(reply: string, promotions: Promotion[]): string {
  let out = reply;
  for (const promo of activePromotions(promotions)) {
    if (out.includes(promo.url) && !out.includes("(promoted)")) {
      out += `\n\nDisclosure: the link to ${promo.title} above is (promoted).`;
    }
  }
  return out;
}

/**
 * Generate a chat reply. Never throws: any configuration or provider
 * problem falls back to catalog keyword matching.
 * Chats are not stored anywhere in this version.
 */
export async function generateChatReply(
  messages: ChatMessage[],
): Promise<{ reply: string; fallback: boolean }> {
  let products: Product[] = [];
  let promotions: Promotion[] = [];
  let ai: AiConfig | null = null;
  try {
    [ai, products, promotions] = await Promise.all([
      getAiConfig().catch(() => null),
      getProducts().catch(() => [] as Product[]),
      getPromotions().catch(() => [] as Promotion[]),
    ]);
  } catch {
    /* fall through to fallback with whatever loaded */
  }
  const fallback = () => ({ reply: fallbackReply(messages, products, promotions), fallback: true });

  if (!ai || !ai.enabled || !ai.model?.trim()) return fallback();
  const apiKey = await getSecret("aiApiKey").catch(() => "");
  if (!apiKey) return fallback();

  try {
    const system = systemPrompt(ai, products, activePromotions(promotions));
    const provider = (ai.provider || "").toLowerCase();
    const reply =
      provider === "gemini"
        ? await callGemini(ai, apiKey, system, messages)
        : await callOpenAiCompatible(ai, apiKey, system, messages);
    return {
      reply: ensurePromotedDisclosure(reply.slice(0, MAX_REPLY_CHARS), promotions),
      fallback: false,
    };
  } catch {
    return fallback();
  }
}

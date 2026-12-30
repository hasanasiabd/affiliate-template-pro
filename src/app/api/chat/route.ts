import { NextResponse } from "next/server";
import { generateChatReply, type ChatMessage } from "../../../lib/ai";
import { getAiConfig } from "../../../lib/catalog";
import { clientIp, rateLimit } from "../../../lib/rate";
import { readJson } from "../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/chat { messages: [{ role: "user" | "assistant", content }] }
 * -> { reply, fallback }
 * Rate limited per IP using the admin's ai.maxPerMinute; each message is
 * capped at ai.maxInput characters and only the last 10 are used.
 * Chats are not stored. The visitor never receives a 500: provider or
 * configuration problems return a catalog-based fallback reply.
 */
export async function POST(req: Request) {
  const ai = await getAiConfig().catch(() => null);
  const maxPerMinute = Math.min(60, Math.max(1, ai?.maxPerMinute || 8));
  const maxInput = Math.min(10000, Math.max(50, ai?.maxInput || 600));

  if (!rateLimit(`chat:${clientIp(req)}`, maxPerMinute)) {
    return NextResponse.json(
      { ok: false, reply: "Too many messages in a short time — please wait a minute and try again.", fallback: true },
      { status: 429 },
    );
  }

  const body = await readJson(req);
  const raw = body && Array.isArray(body.messages) ? body.messages : null;
  if (!raw || raw.length === 0 || raw.length > 50) {
    return NextResponse.json(
      { ok: false, reply: "Please send a message and I will help you choose.", fallback: true },
      { status: 400 },
    );
  }

  const messages: ChatMessage[] = [];
  for (const item of raw.slice(-10)) {
    if (!item || typeof item !== "object") continue;
    const { role, content } = item as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") continue;
    const trimmed = content.trim().slice(0, maxInput);
    if (trimmed) messages.push({ role, content: trimmed });
  }
  if (!messages.some((m) => m.role === "user")) {
    return NextResponse.json(
      { ok: false, reply: "Please tell me what you are looking for.", fallback: true },
      { status: 400 },
    );
  }

  try {
    const { reply, fallback } = await generateChatReply(messages);
    return NextResponse.json({ ok: true, reply, fallback });
  } catch {
    return NextResponse.json({
      ok: true,
      reply: "I could not check the catalog just now. Please browse the product pages, or try again in a moment.",
      fallback: true,
    });
  }
}

"use client";
import { useState } from "react";
import type { AiConfig, Role } from "@/lib/types";
import { saveData } from "./api";
import { Field, Text, Area, Lines, Check, SecretField, StatusLine, useSaver, OwnerNotice, cleanLines } from "./ui";
const PROVIDERS = [["openrouter", "OpenRouter"], ["openai", "OpenAI / ChatGPT"], ["perplexity", "Perplexity"], ["gemini", "Google Gemini"], ["custom", "Custom (OpenAI-compatible)"]];
export default function AiForm({ initial, role, secretStatus }: { initial: AiConfig; role: Role; secretStatus: Record<string, boolean> }) {
  const readOnly = role === "viewer"; const [ai, setAi] = useState(initial); const { status, run } = useSaver();
  const S = (patch: Partial<AiConfig>) => setAi({ ...ai, ...patch });
  return <div className="space-y-4">
    <section className="card p-5">
      <fieldset disabled={readOnly} className="space-y-4">
        <Check label="AI assistant enabled" checked={ai.enabled} onChange={(v) => S({ enabled: v })} />
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Assistant name"><Text value={ai.agentName} onChange={(v) => S({ agentName: v })} /></Field>
          <Field label="Provider"><select className="input" value={ai.provider} onChange={(e) => S({ provider: e.target.value })}>
            {PROVIDERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            {!PROVIDERS.some(([v]) => v === ai.provider) && <option value={ai.provider}>{ai.provider}</option>}</select></Field>
          <Field label="Model" hint="Exact model ID from your provider, e.g. openai/gpt-4o-mini on OpenRouter."><Text value={ai.model} onChange={(v) => S({ model: v })} /></Field>
          <Field label="Base URL (custom provider only)"><Text value={ai.baseUrl} onChange={(v) => S({ baseUrl: v })} placeholder="https://api.example.com/v1" /></Field>
          <Field label="Max messages per minute (per visitor)"><Text type="number" min={1} max={120} value={String(ai.maxPerMinute)} onChange={(v) => S({ maxPerMinute: Number(v) || 1 })} /></Field>
          <Field label="Max input length (characters)"><Text type="number" min={50} max={10000} value={String(ai.maxInput)} onChange={(v) => S({ maxInput: Number(v) || 600 })} /></Field>
        </div>
        <Field label="Welcome message"><Area rows={2} value={ai.welcome} onChange={(v) => S({ welcome: v })} /></Field>
        <Lines label="Quick prompts" value={ai.quickPrompts} onChange={(v) => S({ quickPrompts: v })} />
        <Field label="Assistant rules" hint="Catalog products first; promotions must be honestly marked as promotions.">
          <Area rows={5} value={ai.rules} onChange={(v) => S({ rules: v })} /></Field>
      </fieldset>
      <p className="muted text-sm mt-4">Paid API keys are usually faster and more reliable. Free keys work too, but replies can be slower and rate-limited. The choice (and the bill) is yours — the key is your own.</p>
      {!readOnly && <div className="flex flex-wrap items-center gap-3 mt-4">
        <button type="button" className="btn" disabled={status.kind === "saving"}
          onClick={() => run(() => saveData("ai.json", { ...ai, quickPrompts: cleanLines(ai.quickPrompts) }), "AI settings saved.")}>
          {status.kind === "saving" ? "Saving…" : "Save AI settings"}</button><StatusLine status={status} /></div>}
    </section>
    {role === "owner"
      ? <SecretField name="aiApiKey" label="AI API key (owner only)" saved={Boolean(secretStatus.aiApiKey)} hint="Your own provider key. Stored encrypted on the server, never displayed and never sent to visitors." />
      : <OwnerNotice what="The AI API key" />}
  </div>;
}

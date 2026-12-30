"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Category, Faq, Promotion } from "@/lib/types";
import { saveData, uid, slugify } from "./api";
import { Field, Text, Area, Check, StatusLine, useSaver } from "./ui";

type Row = Record<string, string | boolean>;
function Crud({ file, wrapKey, initial, fields, blank, titleOf, readOnly, saveLabel }: {
  file: string; wrapKey: string; initial: Row[]; readOnly: boolean; saveLabel: string;
  fields: { key: string; label: string; type?: "text" | "area" | "check"; hint?: string; placeholder?: string }[];
  blank: () => Row; titleOf: (r: Row) => string;
}) {
  const [items, setItems] = useState(initial); const [sel, setSel] = useState(String(initial[0]?.id || ""));
  const { status, run } = useSaver();
  const cur = items.find((x) => x.id === sel);
  const set = (k: string, v: string | boolean) => cur && setItems(items.map((x) => x.id === cur.id ? { ...x, [k]: v } : x));
  return <div className="grid lg:grid-cols-[280px_1fr] gap-4 items-start">
    <div className="card p-3 space-y-2 lg:sticky lg:top-20">
      <ul className="space-y-1 max-h-[55vh] overflow-auto">{items.map((x) => <li key={String(x.id)}>
        <button type="button" onClick={() => setSel(String(x.id))} className={`w-full text-left px-3 py-2 rounded-[10px] text-sm ${x.id === sel ? "font-semibold" : ""}`}
          style={x.id === sel ? { background: "var(--paper)", outline: "1px solid var(--line)" } : undefined}>{titleOf(x) || "(untitled)"}</button></li>)}
        {items.length === 0 && <li className="muted text-sm px-2 py-3">Nothing here yet.</li>}</ul>
      {!readOnly && <button type="button" className="btn w-full justify-center" onClick={() => { const b = blank(); setItems([b, ...items]); setSel(String(b.id)); }}><Plus size={16} /> Add</button>}
    </div>
    <div className="card p-5">
      {cur ? <fieldset disabled={readOnly} className="space-y-4">
        {fields.map((f) => f.type === "check"
          ? <Check key={f.key} label={f.label} checked={Boolean(cur[f.key])} onChange={(v) => set(f.key, v)} />
          : <Field key={f.key} label={f.label} hint={f.hint}>{f.type === "area"
            ? <Area rows={4} value={String(cur[f.key] ?? "")} onChange={(v) => set(f.key, v)} placeholder={f.placeholder} />
            : <div className="flex gap-2"><Text value={String(cur[f.key] ?? "")} onChange={(v) => set(f.key, v)} placeholder={f.placeholder} />
              {f.key === "slug" && <button type="button" className="btn-ghost shrink-0 text-sm" onClick={() => set("slug", slugify(String(cur.name || cur.title || "")))}>From name</button>}</div>}</Field>)}
        {!readOnly && <button type="button" className="btn-ghost text-red-600" onClick={() => { if (confirm(`Delete “${titleOf(cur)}”? Saved only when you press ${saveLabel}.`)) { const n = items.filter((x) => x.id !== cur.id); setItems(n); setSel(String(n[0]?.id || "")); } }}><Trash2 size={16} /> Delete</button>}
      </fieldset> : <p className="muted text-sm">Nothing selected.</p>}
      {!readOnly && <div className="flex flex-wrap items-center gap-3 mt-5 pt-4 border-t" style={{ borderColor: "var(--line)" }}>
        <button type="button" className="btn" disabled={status.kind === "saving"} onClick={() => run(() => saveData(file, { [wrapKey]: items }), "Saved.")}>{status.kind === "saving" ? "Saving…" : saveLabel}</button>
        <StatusLine status={status} /></div>}
    </div>
  </div>;
}
export function CategoriesEditor({ initial, readOnly }: { initial: Category[]; readOnly: boolean }) {
  return <Crud file="categories.json" wrapKey="categories" initial={initial as unknown as Row[]} readOnly={readOnly} saveLabel="Save categories"
    titleOf={(r) => String(r.name)} blank={() => ({ id: uid("cat"), name: "New category", slug: "", description: "", icon: "" })}
    fields={[{ key: "name", label: "Name" }, { key: "slug", label: "Slug (URL)", hint: "Products link to this slug." }, { key: "description", label: "Description", type: "area" }, { key: "icon", label: "Icon name", hint: "Short keyword, e.g. mouse, keyboard, desk." }]} />;
}
export function FaqsEditor({ initial, readOnly }: { initial: Faq[]; readOnly: boolean }) {
  return <Crud file="faqs.json" wrapKey="faqs" initial={initial as unknown as Row[]} readOnly={readOnly} saveLabel="Save FAQs"
    titleOf={(r) => String(r.q)} blank={() => ({ id: uid("faq"), q: "New question?", a: "" })}
    fields={[{ key: "q", label: "Question" }, { key: "a", label: "Answer", type: "area" }]} />;
}
export function PromotionsEditor({ initial, readOnly }: { initial: Promotion[]; readOnly: boolean }) {
  return <Crud file="promotions.json" wrapKey="promotions" initial={initial as unknown as Row[]} readOnly={readOnly} saveLabel="Save promotions"
    titleOf={(r) => String(r.title)} blank={() => ({ id: uid("promo"), title: "New promotion", description: "", url: "", keywords: "", active: true })}
    fields={[{ key: "title", label: "Title" }, { key: "description", label: "Description", type: "area", hint: "The AI assistant may mention active promotions, always marked as a promotion." },
      { key: "url", label: "URL", placeholder: "https://…" }, { key: "keywords", label: "Keywords", hint: "Comma-separated words that trigger this promotion in chat." },
      { key: "active", label: "Active", type: "check" }]} />;
}

"use client";
import { useMemo, useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { saveData, uploadMedia, uid, slugify } from "./api";
import { Field, Text, Area, Lines, Check, StatusLine, useSaver, cleanLines } from "./ui";

const blank = (): Product => ({ id: uid("product"), slug: "", title: "New product", brand: "", category: "", tagline: "", price: "", priceUpdatedDate: "", affiliateUrl: "#demo-link", rating: 4.5, badge: "", image: "", imageAlt: "", hue: 168, quickVerdict: "", buyIf: [], skipIf: [], testingSummary: "", pros: [], cons: [], review: [], specs: [], alternatives: [], faqs: [], publishedAt: new Date().toISOString().slice(0, 10), demo: true });

type RowDef = { key: string; label: string; placeholder?: string; area?: boolean };
function Rows<T extends Record<string, string | undefined>>({ label, hint, items, fields, blank, addLabel, onChange }: {
  label: string; hint: string; items: T[]; fields: RowDef[]; blank: T; addLabel: string; onChange: (v: T[]) => void;
}) {
  const setRow = (i: number, k: string, v: string) => onChange(items.map((r, j) => j === i ? { ...r, [k]: v } : r));
  return <fieldset className="space-y-3 rounded-[10px] border p-4" style={{ borderColor: "var(--line)" }}>
    <legend className="label px-1">{label}</legend>
    <p className="muted text-xs -mt-1">{hint}</p>
    {items.length === 0 && <p className="muted text-sm">Nothing here yet — press “{addLabel}” to add the first one.</p>}
    {items.map((r, i) => <div key={i} className="space-y-3 rounded-[10px] border p-3" style={{ borderColor: "var(--line)", background: "var(--paper)" }}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold muted">{label.replace(/s$/, "")} {i + 1}</span>
        <button type="button" className="btn-ghost text-red-600 text-sm" aria-label={`Remove ${label} row ${i + 1}`}
          onClick={() => onChange(items.filter((_, j) => j !== i))}><Trash2 size={15} /> Remove</button>
      </div>
      {fields.map((f) => <Field key={f.key} label={f.label}>{f.area
        ? <Area rows={3} value={r[f.key] ?? ""} placeholder={f.placeholder} onChange={(v) => setRow(i, f.key, v)} />
        : <Text value={r[f.key] ?? ""} placeholder={f.placeholder} onChange={(v) => setRow(i, f.key, v)} />}</Field>)}
    </div>)}
    <button type="button" className="btn-ghost text-sm" onClick={() => onChange([...items, { ...blank }])}><Plus size={15} /> {addLabel}</button>
  </fieldset>;
}

function Editor({ p, categories, readOnly, onChange, onDelete }: { p: Product; categories: Category[]; readOnly: boolean; onChange: (p: Product) => void; onDelete: () => void }) {
  const set = <K extends keyof Product>(k: K, v: Product[K]) => onChange({ ...p, [k]: v });
  const [upMsg, setUpMsg] = useState("");
  return <fieldset disabled={readOnly} className="space-y-4">
    <div className="grid sm:grid-cols-2 gap-4">
      <Field label="Title"><Text value={p.title} onChange={(v) => set("title", v)} /></Field>
      <Field label="Slug (URL)" hint="Lowercase with hyphens. Changing it changes the product URL.">
        <div className="flex gap-2"><Text value={p.slug} onChange={(v) => set("slug", v)} /><button type="button" className="btn-ghost shrink-0 text-sm" onClick={() => set("slug", slugify(p.title))}>From title</button></div></Field>
      <Field label="Brand"><Text value={p.brand} onChange={(v) => set("brand", v)} /></Field>
      <Field label="Category"><select className="input" value={p.category} onChange={(e) => set("category", e.target.value)}>
        <option value="">— choose —</option>{categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        {p.category && !categories.some((c) => c.slug === p.category) && <option value={p.category}>{p.category} (not in categories)</option>}</select></Field>
      <Field label="Price (display text)"><Text value={p.price} onChange={(v) => set("price", v)} placeholder="$79.00" /></Field>
      <Field label="Price checked / note"><Text value={p.priceUpdatedDate} onChange={(v) => set("priceUpdatedDate", v)} placeholder="Checked 2026-12-29" /></Field>
      <Field label="Affiliate URL" hint="Use #demo-link for demo products — it renders as a demo, never as a real affiliate link."><Text value={p.affiliateUrl} onChange={(v) => set("affiliateUrl", v)} /></Field>
      <Field label="Badge (optional)"><Text value={p.badge || ""} onChange={(v) => set("badge", v)} placeholder="Editor's choice" /></Field>
      <Field label="Rating (0–5)"><Text type="number" min={0} max={5} step={0.1} value={String(p.rating)} onChange={(v) => set("rating", Math.min(5, Math.max(0, Number(v) || 0)))} /></Field>
      <Field label="Colour hue (0–360, used when no image)"><Text type="number" min={0} max={360} value={String(p.hue)} onChange={(v) => set("hue", Number(v) || 0)} /></Field>
      <Field label="Published date"><Text type="date" value={p.publishedAt} onChange={(v) => set("publishedAt", v)} /></Field>
      <Check label="Demo product" checked={Boolean(p.demo)} onChange={(v) => set("demo", v)} />
    </div>
    <Field label="Tagline"><Text value={p.tagline} onChange={(v) => set("tagline", v)} /></Field>
    <div className="grid sm:grid-cols-2 gap-4">
      <Field label="Image URL" hint="Paste a URL, or upload your own/licensed image. Do not use Amazon product images (Amazon policy).">
        <Text value={p.image} onChange={(v) => set("image", v)} placeholder="/uploads/my-photo.jpg" /></Field>
      <Field label="Upload image"><input type="file" accept="image/*,video/*" className="input" onChange={async (e) => {
        const f = e.target.files?.[0]; if (!f) return; setUpMsg("Uploading…");
        const r = await uploadMedia(f); setUpMsg(r.message); if (r.ok && r.url) set("image", r.url);
      }} /></Field>
    </div>
    {upMsg && <p className="muted text-sm flex items-center gap-2"><Upload size={15} />{upMsg}</p>}
    {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of arbitrary upload URL */}
    {p.image && <img src={p.image} alt={p.imageAlt || p.title} className="max-h-48 rounded-[10px] border" style={{ borderColor: "var(--line)" }} />}
    <Field label="Image alt text"><Text value={p.imageAlt} onChange={(v) => set("imageAlt", v)} /></Field>
    <Field label="Quick verdict"><Area rows={3} value={p.quickVerdict} onChange={(v) => set("quickVerdict", v)} /></Field>
    <div className="grid sm:grid-cols-2 gap-4">
      <Lines label="Buy it if…" value={p.buyIf} onChange={(v) => set("buyIf", v)} />
      <Lines label="Skip it if…" value={p.skipIf} onChange={(v) => set("skipIf", v)} />
      <Lines label="Pros" value={p.pros} onChange={(v) => set("pros", v)} />
      <Lines label="Cons" value={p.cons} onChange={(v) => set("cons", v)} />
    </div>
    <Field label="Testing summary"><Area rows={3} value={p.testingSummary} onChange={(v) => set("testingSummary", v)} /></Field>
    <Lines label="Review paragraphs" value={p.review} onChange={(v) => set("review", v)} hint="One paragraph per line." />
    <Rows label="Specs" hint="One row per specification. Benefit is optional — say why it matters to the reader."
      items={p.specs} blank={{ label: "", value: "", benefit: "" }} addLabel="Add spec" onChange={(v) => set("specs", v)}
      fields={[{ key: "label", label: "Label", placeholder: "Weight" }, { key: "value", label: "Value", placeholder: "120 g" }, { key: "benefit", label: "Benefit (optional)", placeholder: "Easy to carry" }]} />
    <Rows label="Alternatives" hint="Other products a reader might choose instead. Use #demo-link for demo links."
      items={p.alternatives} blank={{ name: "", priceRange: "", bestFor: "", url: "#demo-link" }} addLabel="Add alternative" onChange={(v) => set("alternatives", v)}
      fields={[{ key: "name", label: "Name", placeholder: "Other mouse" }, { key: "priceRange", label: "Price range", placeholder: "$50–70" }, { key: "bestFor", label: "Best for", placeholder: "Small hands" }, { key: "url", label: "Link", placeholder: "#demo-link" }]} />
    <Rows label="Product FAQs" hint="Questions about this product only. Site-wide questions live in Admin → FAQs. These appear on the product page."
      items={p.faqs} blank={{ q: "", a: "" }} addLabel="Add question" onChange={(v) => set("faqs", v)}
      fields={[{ key: "q", label: "Question", placeholder: "Is it wireless?" }, { key: "a", label: "Answer", placeholder: "Yes — Bluetooth and USB receiver.", area: true }]} />
    {!readOnly && <button type="button" className="btn-ghost text-red-600" onClick={() => { if (confirm(`Delete “${p.title}”? This is only saved when you press Save all products.`)) onDelete(); }}><Trash2 size={16} /> Delete this product</button>}
  </fieldset>;
}

export default function ProductsEditor({ initial, categories, readOnly }: { initial: Product[]; categories: Category[]; readOnly: boolean }) {
  const [items, setItems] = useState(initial); const [sel, setSel] = useState(initial[0]?.id || ""); const [q, setQ] = useState("");
  const { status, setStatus, run } = useSaver();
  const current = items.find((p) => p.id === sel);
  const shown = useMemo(() => items.filter((p) => (p.title + p.brand + p.slug).toLowerCase().includes(q.toLowerCase())), [items, q]);
  async function save() {
    const slugs = items.map((p) => p.slug.trim());
    if (slugs.some((s) => !s)) { setStatus({ kind: "error", text: "Every product needs a slug." }); return; }
    if (new Set(slugs).size !== slugs.length) { setStatus({ kind: "error", text: "Two products share the same slug. Make each slug unique." }); return; }
    for (const p of items) {
      for (const f of p.faqs) if (Boolean(f.q.trim()) !== Boolean(f.a.trim())) { setStatus({ kind: "error", text: `“${p.title}”: every FAQ needs both a question and an answer (or remove the empty row).` }); return; }
      for (const sp of p.specs) if (Boolean(sp.label.trim()) !== Boolean(sp.value.trim())) { setStatus({ kind: "error", text: `“${p.title}”: every spec needs both a label and a value (or remove the empty row).` }); return; }
      for (const a of p.alternatives) if (!a.name.trim() && (a.priceRange.trim() || a.bestFor.trim())) { setStatus({ kind: "error", text: `“${p.title}”: every alternative needs a name (or remove the empty row).` }); return; }
    }
    const cleaned = items.map((p) => ({ ...p,
      buyIf: cleanLines(p.buyIf), skipIf: cleanLines(p.skipIf), pros: cleanLines(p.pros), cons: cleanLines(p.cons), review: cleanLines(p.review),
      faqs: p.faqs.map((f) => ({ q: f.q.trim(), a: f.a.trim() })).filter((f) => f.q && f.a),
      specs: p.specs.map((sp) => ({ label: sp.label.trim(), value: sp.value.trim(), ...(sp.benefit?.trim() ? { benefit: sp.benefit.trim() } : {}) })).filter((sp) => sp.label && sp.value),
      alternatives: p.alternatives.map((a) => ({ name: a.name.trim(), priceRange: a.priceRange.trim(), bestFor: a.bestFor.trim(), url: a.url.trim() || "#demo-link" })).filter((a) => a.name),
    }));
    const r = await run(() => saveData("products.json", { products: cleaned }), "All products saved.");
    if (r.ok) setItems(cleaned);
  }
  return <div className="grid lg:grid-cols-[280px_1fr] gap-4 items-start">
    <div className="card p-3 space-y-2 lg:sticky lg:top-20">
      <input className="input" placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
      <ul className="space-y-1 max-h-[50vh] overflow-auto">{shown.map((p) => <li key={p.id}>
        <button type="button" onClick={() => setSel(p.id)} className={`w-full text-left px-3 py-2 rounded-[10px] text-sm ${p.id === sel ? "font-semibold" : ""}`}
          style={p.id === sel ? { background: "var(--paper)", outline: "1px solid var(--line)" } : undefined}>
          {p.title}{p.demo && <span className="muted text-xs"> · demo</span>}<span className="muted block text-xs truncate">{p.slug}</span></button></li>)}
        {shown.length === 0 && <li className="muted text-sm px-2 py-3">No products match.</li>}</ul>
      {!readOnly && <button type="button" className="btn w-full justify-center" onClick={() => { const b = blank(); setItems([b, ...items]); setSel(b.id); }}><Plus size={16} /> Add product</button>}
    </div>
    <div className="card p-5">
      {current ? <Editor key={current.id} p={current} categories={categories} readOnly={readOnly}
        onChange={(p) => setItems(items.map((x) => x.id === p.id ? p : x))}
        onDelete={() => { const next = items.filter((x) => x.id !== current.id); setItems(next); setSel(next[0]?.id || ""); }} />
        : <p className="muted text-sm">No product selected. Add one to get started.</p>}
      {!readOnly && <div className="flex flex-wrap items-center gap-3 mt-5 pt-4 border-t" style={{ borderColor: "var(--line)" }}>
        <button type="button" className="btn" disabled={status.kind === "saving"} onClick={save}>{status.kind === "saving" ? "Saving…" : "Save all products"}</button>
        <StatusLine status={status} /></div>}
    </div>
  </div>;
}

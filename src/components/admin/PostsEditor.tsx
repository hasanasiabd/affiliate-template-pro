"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Post, Product } from "@/lib/types";
import { saveData, uid, slugify } from "./api";
import { Field, Text, Area, Lines, StatusLine, useSaver, cleanLines } from "./ui";
const blank = (): Post => ({ id: uid("post"), slug: "", title: "New post", excerpt: "", category: "Buying guide", readTime: "5 min read", publishedAt: new Date().toISOString().slice(0, 10), updatedAt: new Date().toISOString().slice(0, 10), keyTakeaways: [], sections: [{ heading: "", content: "" }], hue: 168 });
export default function PostsEditor({ initial, products, readOnly }: { initial: Post[]; products: Product[]; readOnly: boolean }) {
  const [items, setItems] = useState(initial); const [sel, setSel] = useState(initial[0]?.id || "");
  const { status, setStatus, run } = useSaver();
  const p = items.find((x) => x.id === sel);
  const set = (patch: Partial<Post>) => p && setItems(items.map((x) => x.id === p.id ? { ...x, ...patch } : x));
  async function save() {
    const slugs = items.map((x) => x.slug.trim());
    if (slugs.some((s) => !s)) { setStatus({ kind: "error", text: "Every post needs a slug." }); return; }
    if (new Set(slugs).size !== slugs.length) { setStatus({ kind: "error", text: "Two posts share the same slug." }); return; }
    const cleaned = items.map((x) => ({ ...x, keyTakeaways: cleanLines(x.keyTakeaways), sections: x.sections.filter((s) => s.heading.trim() || s.content.trim()) }));
    const r = await run(() => saveData("posts.json", { posts: cleaned }), "All posts saved."); if (r.ok) setItems(cleaned);
  }
  return <div className="grid lg:grid-cols-[280px_1fr] gap-4 items-start">
    <div className="card p-3 space-y-2 lg:sticky lg:top-20">
      <ul className="space-y-1 max-h-[55vh] overflow-auto">{items.map((x) => <li key={x.id}>
        <button type="button" onClick={() => setSel(x.id)} className={`w-full text-left px-3 py-2 rounded-[10px] text-sm ${x.id === sel ? "font-semibold" : ""}`}
          style={x.id === sel ? { background: "var(--paper)", outline: "1px solid var(--line)" } : undefined}>{x.title}<span className="muted block text-xs truncate">{x.slug}</span></button></li>)}
        {items.length === 0 && <li className="muted text-sm px-2 py-3">No posts yet.</li>}</ul>
      {!readOnly && <button type="button" className="btn w-full justify-center" onClick={() => { const b = blank(); setItems([b, ...items]); setSel(b.id); }}><Plus size={16} /> Add post</button>}
    </div>
    <div className="card p-5">
      {p ? <fieldset disabled={readOnly} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title"><Text value={p.title} onChange={(v) => set({ title: v })} /></Field>
          <Field label="Slug (URL)"><div className="flex gap-2"><Text value={p.slug} onChange={(v) => set({ slug: v })} />
            <button type="button" className="btn-ghost shrink-0 text-sm" onClick={() => set({ slug: slugify(p.title) })}>From title</button></div></Field>
          <Field label="Category"><Text value={p.category} onChange={(v) => set({ category: v })} /></Field>
          <Field label="Read time"><Text value={p.readTime} onChange={(v) => set({ readTime: v })} placeholder="6 min read" /></Field>
          <Field label="Published"><Text type="date" value={p.publishedAt} onChange={(v) => set({ publishedAt: v })} /></Field>
          <Field label="Updated"><Text type="date" value={p.updatedAt} onChange={(v) => set({ updatedAt: v })} /></Field>
          <Field label="Colour hue (0–360)"><Text type="number" min={0} max={360} value={String(p.hue)} onChange={(v) => set({ hue: Number(v) || 0 })} /></Field>
        </div>
        <Field label="Excerpt"><Area rows={3} value={p.excerpt} onChange={(v) => set({ excerpt: v })} /></Field>
        <Lines label="Key takeaways" value={p.keyTakeaways} onChange={(v) => set({ keyTakeaways: v })} />
        <div className="space-y-3"><h3 className="font-semibold">Sections</h3>
          {p.sections.map((s, i) => <div key={i} className="card p-4 space-y-3" style={{ background: "var(--paper)" }}>
            <Field label={`Section ${i + 1} heading`}><Text value={s.heading} onChange={(v) => set({ sections: p.sections.map((x, j) => j === i ? { ...x, heading: v } : x) })} /></Field>
            <Field label="Content"><Area rows={5} value={s.content} onChange={(v) => set({ sections: p.sections.map((x, j) => j === i ? { ...x, content: v } : x) })} /></Field>
            <Field label="Recommended product (optional)"><select className="input" value={s.recommendedProductSlug || ""}
              onChange={(e) => set({ sections: p.sections.map((x, j) => j === i ? { ...x, recommendedProductSlug: e.target.value || undefined } : x) })}>
              <option value="">— none —</option>{products.map((pr) => <option key={pr.id} value={pr.slug}>{pr.title}</option>)}</select></Field>
            {!readOnly && <button type="button" className="btn-ghost text-sm text-red-600" onClick={() => set({ sections: p.sections.filter((_, j) => j !== i) })}><Trash2 size={15} /> Remove section</button>}
          </div>)}
          {!readOnly && <button type="button" className="btn-ghost" onClick={() => set({ sections: [...p.sections, { heading: "", content: "" }] })}><Plus size={16} /> Add section</button>}
        </div>
        {!readOnly && <button type="button" className="btn-ghost text-red-600" onClick={() => { if (confirm(`Delete “${p.title}”? Saved only when you press Save all posts.`)) { const n = items.filter((x) => x.id !== p.id); setItems(n); setSel(n[0]?.id || ""); } }}><Trash2 size={16} /> Delete this post</button>}
      </fieldset> : <p className="muted text-sm">No post selected.</p>}
      {!readOnly && <div className="flex flex-wrap items-center gap-3 mt-5 pt-4 border-t" style={{ borderColor: "var(--line)" }}>
        <button type="button" className="btn" disabled={status.kind === "saving"} onClick={save}>{status.kind === "saving" ? "Saving…" : "Save all posts"}</button><StatusLine status={status} /></div>}
    </div>
  </div>;
}

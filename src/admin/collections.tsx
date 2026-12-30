import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { parseImage, productCategories } from "@/store/site-types";
import { adminDb, slugify, str, type Entry } from "./db";
import { AdminPage, GalleryField, ImageField } from "./fields";

type FormProps = { entry: Entry; change: (patch: Entry) => void; isNew: boolean; rows: Entry[] };

type Collection = {
  table: "products" | "portfolio_items" | "reviews";
  title: string;
  intro: string;
  itemName: string;
  blank: () => Entry;
  summary: (entry: Entry) => { title: string; note: string; image: string | null };
  check: (entry: Entry) => string | null;
  Form: (props: FormProps) => ReactNode;
  groups?: { field: string; options: readonly { id: string; label: string }[] };
};

function CollectionManager({ table, title, intro, itemName, blank, summary, check, Form, groups }: Collection) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [editing, setEditing] = useState<Entry | null>(null);
  const [group, setGroup] = useState(groups?.options[0]?.id ?? "");
  const [message, setMessage] = useState("");

  const query = useQuery({
    queryKey: ["admin", table],
    queryFn: async () => {
      const { data, error } = await adminDb.from(table).select("*").order("sort_order");
      if (error) throw error;
      return (data ?? []) as Entry[];
    },
  });
  const rows = query.data ?? [];
  const visible = groups ? rows.filter((row) => row[groups.field] === group) : rows;

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ["admin", table] });
    await queryClient.invalidateQueries({ queryKey: ["site"] });
    await router.invalidate();
  }
  const failure = (error: unknown) => {
    const code = typeof error === "object" && error && "code" in error ? error.code : "";
    setMessage(code === "23505" ? "Another product already uses this page address. Choose a different one." : "That did not work. Check that you are signed in as an admin and try again.");
  };

  const save = useMutation({
    mutationFn: async (entry: Entry) => {
      const { id, created_at: _created, updated_at: _updated, ...fields } = entry;
      if (Array.isArray(fields["styles"])) fields["styles"] = fields["styles"].map((style) => str(style).trim()).filter(Boolean);
      if (typeof id === "string") {
        const { error } = await adminDb.from(table).update(fields).eq("id", id);
        if (error) throw error;
      } else {
        const last = Math.max(0, ...rows.map((row) => (typeof row["sort_order"] === "number" ? row["sort_order"] : 0)));
        const { error } = await adminDb.from(table).insert({ ...fields, sort_order: last + 1 });
        if (error) throw error;
      }
    },
    onSuccess: async () => { setEditing(null); setMessage(""); await refresh(); },
    onError: failure,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await adminDb.from(table).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: failure,
  });
  const swap = useMutation({
    mutationFn: async ([first, second]: [Entry, Entry]) => {
      for (const [row, order] of [[first, second["sort_order"]], [second, first["sort_order"]]] as const) {
        const { error } = await adminDb.from(table).update({ sort_order: order }).eq("id", row["id"]);
        if (error) throw error;
      }
    },
    onSuccess: refresh,
    onError: failure,
  });
  const busy = save.isPending || remove.isPending || swap.isPending;

  return (
    <AdminPage title={title} intro={intro}>
      {editing ? (
        <form className="admin-card" onSubmit={(event) => {
          event.preventDefault();
          const problem = check(editing);
          if (problem) { setMessage(problem); return; }
          save.mutate(editing);
        }}>
          <h2>{editing["id"] ? `Edit ${itemName}` : `Add ${itemName}`}</h2>
          <div className="admin-fields">
            <Form entry={editing} isNew={!editing["id"]} rows={rows} change={(patch) => { setEditing({ ...editing, ...patch }); setMessage(""); }} />
          </div>
          <div className="admin-actions">
            <button className="button" type="submit" disabled={busy}>{save.isPending ? "Saving…" : "Save"}</button>
            <button className="small-button" type="button" onClick={() => { setEditing(null); setMessage(""); }}>Cancel</button>
            {message && <span className="notice" role="alert">{message}</span>}
          </div>
        </form>
      ) : (
        <>
          <div className="admin-toolbar">
            {groups ? (
              <div className="admin-tabs" role="group" aria-label="Categories">
                {groups.options.map(({ id, label }) => (
                  <button type="button" className="small-button" key={id} aria-pressed={id === group} onClick={() => setGroup(id)}>{label}</button>
                ))}
              </div>
            ) : <span />}
            <button className="button" type="button" onClick={() => setEditing({ ...blank(), ...(groups ? { [groups.field]: group } : {}) })}><Plus aria-hidden="true" /> Add {itemName}</button>
          </div>
          {message && <p className="notice" role="alert">{message}</p>}
          {query.isPending && <p role="status">Loading…</p>}
          {query.isError && <p className="notice" role="alert">This list could not be loaded.</p>}
          {query.data && visible.length === 0 && <p className="admin-card">Nothing here yet. Use “Add {itemName}” to create the first one.</p>}
          <ul className="admin-list" role="list">
            {visible.map((row, index) => {
              const { title: name, note, image } = summary(row);
              const previous = visible[index - 1];
              const next = visible[index + 1];
              return (
                <li className="admin-row" key={str(row["id"])}>
                  {image ? <img src={image} alt="" loading="lazy" /> : <span className="admin-thumb" aria-hidden="true" />}
                  <div><strong>{name}</strong><span>{note}</span></div>
                  <div className="admin-row-actions">
                    <button type="button" className="small-button" aria-label={`Move ${name} up`} disabled={!previous || busy} onClick={() => previous && swap.mutate([row, previous])}><ArrowUp aria-hidden="true" /></button>
                    <button type="button" className="small-button" aria-label={`Move ${name} down`} disabled={!next || busy} onClick={() => next && swap.mutate([row, next])}><ArrowDown aria-hidden="true" /></button>
                    <button type="button" className="small-button" aria-label={`Edit ${name}`} onClick={() => { setEditing(row); setMessage(""); }}><Pencil aria-hidden="true" /> Edit</button>
                    <button type="button" className="small-button small-button--danger" aria-label={`Delete ${name}`} disabled={busy} onClick={() => {
                      if (window.confirm(`Delete “${name}”? This cannot be undone.`)) remove.mutate(str(row["id"]));
                    }}><Trash2 aria-hidden="true" /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </AdminPage>
  );
}

function Text({ label, value, onChange, hint, wide = false, area = false }: {
  label: string; value: unknown; onChange: (value: string) => void; hint?: string; wide?: boolean; area?: boolean;
}) {
  return (
    <label className={`field ${wide || area ? "wide" : ""}`}>
      {label}
      {area ? <textarea rows={4} value={str(value)} onChange={(event) => onChange(event.target.value)} />
        : <input value={str(value)} onChange={(event) => onChange(event.target.value)} />}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function ProductForm({ entry, change, isNew }: FormProps) {
  const styles = Array.isArray(entry["styles"]) ? entry["styles"].map(str) : [];
  return (
    <>
      <Text label="Name" value={entry["name"]} onChange={(name) => change(isNew ? { name, slug: slugify(name) } : { name })} />
      <Text label="Page address" value={entry["slug"]} onChange={(slug) => change({ slug: slugify(slug) })} hint={`The product page opens at /products/${str(entry["slug"]) || "…"}. Changing it breaks old links.`} />
      <label className="field">
        Category
        <select value={str(entry["category"])} onChange={(event) => change({ category: event.target.value })}>
          {productCategories.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <Text label="Description" value={entry["description"]} onChange={(description) => change({ description })} area />
      <Text label="Styles to ask about" value={styles.join("\n")} onChange={(text) => change({ styles: text.split("\n") })} area hint="One per line. Leave empty for none." />
      <ImageField label="Main photo" folder="products" value={entry["image"]} onChange={(image) => change({ image })} />
      <GalleryField label="More photos" folder="products" value={entry["gallery"]} onChange={(gallery) => change({ gallery })} />
    </>
  );
}

export function ProductsAdmin() {
  return (
    <CollectionManager
      table="products" title="Products" itemName="product"
      intro="Add, edit, remove and reorder products. The order here is the order on the site."
      groups={{ field: "category", options: productCategories }}
      blank={() => ({ name: "", slug: "", description: "", category: "patches", styles: [], image: null, gallery: [] })}
      summary={(entry) => ({ title: str(entry["name"]), note: `/products/${str(entry["slug"])}`, image: parseImage(entry["image"])?.src ?? null })}
      check={(entry) => {
        if (!str(entry["name"]).trim()) return "Enter a product name.";
        if (!str(entry["slug"])) return "Enter a page address using letters and numbers.";
        return null;
      }}
      Form={ProductForm}
    />
  );
}

function PortfolioForm({ entry, change, rows }: FormProps) {
  const categories = [...new Set(rows.map((row) => str(row["category"])).filter(Boolean))];
  return (
    <>
      <Text label="Title" value={entry["title"]} onChange={(title) => change({ title })} />
      <Text label="Description" value={entry["description"]} onChange={(description) => change({ description })} area hint="Two short sentences describing the photo. Keep the length similar to the other items." />
      <label className="field">
        Category
        <input list="portfolio-categories" value={str(entry["category"])} onChange={(event) => change({ category: event.target.value })} />
        <datalist id="portfolio-categories">{categories.map((name) => <option key={name} value={name} />)}</datalist>
        <small>Visitors can filter the portfolio by category.</small>
      </label>
      <ImageField label="Photo" folder="portfolio" value={entry["image"]} onChange={(image) => change({ image })} required />
    </>
  );
}

export function PortfolioAdmin() {
  return (
    <CollectionManager
      table="portfolio_items" title="Portfolio" itemName="portfolio item"
      intro="Each item is one box on the Portfolio page: a photo, a title, a short description and a category."
      blank={() => ({ title: "", description: "", category: "", image: null })}
      summary={(entry) => ({ title: str(entry["title"]), note: str(entry["category"]), image: parseImage(entry["image"])?.src ?? null })}
      check={(entry) => {
        if (!str(entry["title"]).trim()) return "Enter a title.";
        if (!parseImage(entry["image"])) return "Upload a photo.";
        return null;
      }}
      Form={PortfolioForm}
    />
  );
}

function ReviewForm({ entry, change }: FormProps) {
  const photo = str(entry["photo_url"]);
  return (
    <>
      <Text label="Customer name" value={entry["name"]} onChange={(name) => change({ name })} />
      <label className="field">
        Rating
        <select value={String(entry["rating"] ?? 5)} onChange={(event) => change({ rating: Number(event.target.value) })}>
          {[5, 4, 3, 2, 1].map((stars) => <option key={stars} value={stars}>{stars} out of 5 stars</option>)}
        </select>
      </label>
      <Text label="Review text" value={entry["quote"]} onChange={(quote) => change({ quote })} area />
      <ImageField label="Customer photo (optional)" folder="reviews" value={photo ? { src: photo, alt: "", width: 100, height: 100 } : null} onChange={(image) => change({ photo_url: image?.src ?? null })} />
    </>
  );
}

export function ReviewsAdmin() {
  return (
    <CollectionManager
      table="reviews" title="Reviews" itemName="review"
      intro="Customer reviews shown on the home page."
      blank={() => ({ name: "", quote: "", rating: 5, photo_url: null })}
      summary={(entry) => ({ title: str(entry["name"]), note: str(entry["quote"]), image: str(entry["photo_url"]) || null })}
      check={(entry) => (!str(entry["name"]).trim() || !str(entry["quote"]).trim() ? "Enter the customer’s name and their review." : null)}
      Form={ReviewForm}
    />
  );
}

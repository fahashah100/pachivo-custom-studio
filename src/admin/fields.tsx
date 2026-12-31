import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { parseImage, type SiteImage } from "@/store/site-types";
import { Image } from "@/store/image";
import { str, uploadImage, type Entry } from "./db";

export type SimpleField = { key: string; label: string; type: "text" | "textarea" | "number"; hint?: string; wide?: boolean };
export type Field =
  | SimpleField
  | { key: string; label: string; type: "list"; hint?: string }
  | { key: string; label: string; type: "items"; itemLabel: string; fields: SimpleField[] };

function move<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(to, 0, item);
  return next;
}

export function RowButtons({ index, count, label, onMove, onRemove }: {
  index: number;
  count: number;
  label: string;
  onMove: (to: number) => void;
  onRemove: () => void;
}) {
  return (
    <div className="admin-row-actions">
      <button type="button" className="small-button" aria-label={`Move ${label} up`} disabled={index === 0} onClick={() => onMove(index - 1)}><ArrowUp aria-hidden="true" /></button>
      <button type="button" className="small-button" aria-label={`Move ${label} down`} disabled={index === count - 1} onClick={() => onMove(index + 1)}><ArrowDown aria-hidden="true" /></button>
      <button type="button" className="small-button small-button--danger" aria-label={`Remove ${label}`} onClick={onRemove}><Trash2 aria-hidden="true" /></button>
    </div>
  );
}

function SimpleInput({ field, value, onChange, label }: { field: SimpleField; value: unknown; onChange: (value: unknown) => void; label?: string }) {
  const text = field.type === "number" ? String(typeof value === "number" ? value : 0) : str(value);
  return (
    <label className={`field ${field.wide || field.type === "textarea" ? "wide" : ""}`}>
      {label ?? field.label}
      {field.type === "textarea"
        ? <textarea rows={4} value={text} onChange={(event) => onChange(event.target.value)} />
        : <input type={field.type} value={text} onChange={(event) => onChange(field.type === "number" ? Number(event.target.value) : event.target.value)} />}
      {field.hint && <small>{field.hint}</small>}
    </label>
  );
}

// Edits one group of texts from a description of its fields.
export function FieldEditor({ fields, value, onChange }: { fields: Field[]; value: Entry; onChange: (value: Entry) => void }) {
  const set = (key: string, next: unknown) => onChange({ ...value, [key]: next });

  return (
    <div className="admin-fields">
      {fields.map((field) => {
        if (field.type === "list") {
          const items = Array.isArray(value[field.key]) ? (value[field.key] as unknown[]).map(str) : [];
          return (
            <fieldset className="field wide" key={field.key}>
              <legend>{field.label}</legend>
              {field.hint && <small>{field.hint}</small>}
              <div className="repeat-list">
                {items.map((item, index) => (
                  <div className="repeat-item" key={index}>
                    <input aria-label={`${field.label} ${index + 1}`} value={item} onChange={(event) => set(field.key, items.map((old, at) => (at === index ? event.target.value : old)))} />
                    <RowButtons index={index} count={items.length} label={`${field.label} ${index + 1}`} onMove={(to) => set(field.key, move(items, index, to))} onRemove={() => set(field.key, items.filter((_, at) => at !== index))} />
                  </div>
                ))}
              </div>
              <button type="button" className="small-button" onClick={() => set(field.key, [...items, ""])}><Plus aria-hidden="true" /> Add</button>
            </fieldset>
          );
        }
        if (field.type === "items") {
          const items = Array.isArray(value[field.key]) ? (value[field.key] as Entry[]) : [];
          return (
            <fieldset className="field wide" key={field.key}>
              <legend>{field.label}</legend>
              <div className="repeat-list">
                {items.map((item, index) => (
                  <div className="repeat-item" key={index}>
                    <div className="repeat-item-fields">
                      {field.fields.map((sub) => (
                        <SimpleInput key={sub.key} field={sub} label={`${sub.label} (${field.itemLabel} ${index + 1})`} value={item[sub.key]}
                          onChange={(next) => set(field.key, items.map((old, at) => (at === index ? { ...old, [sub.key]: next } : old)))} />
                      ))}
                    </div>
                    <RowButtons index={index} count={items.length} label={`${field.itemLabel} ${index + 1}`} onMove={(to) => set(field.key, move(items, index, to))} onRemove={() => set(field.key, items.filter((_, at) => at !== index))} />
                  </div>
                ))}
              </div>
              <button type="button" className="small-button" onClick={() => set(field.key, [...items, {}])}><Plus aria-hidden="true" /> Add {field.itemLabel}</button>
            </fieldset>
          );
        }
        return <SimpleInput key={field.key} field={field} value={value[field.key]} onChange={(next) => set(field.key, next)} />;
      })}
    </div>
  );
}

// One photo: shows it, replaces it with an upload, and edits its description.
export function ImageField({ label, folder, value, onChange, required = false }: {
  label: string;
  folder: string;
  value: unknown;
  onChange: (image: SiteImage | null) => void;
  required?: boolean;
}) {
  const image = parseImage(value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <div className="field wide">
      <span>{label}</span>
      <div className="image-field">
        {image ? <Image className="admin-thumb" src={image.src} alt="" /> : <span className="admin-thumb" aria-hidden="true" />}
        <input type="file" accept="image/png,image/jpeg,image/webp" aria-label={`Upload ${label.toLowerCase()}`} disabled={busy} onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setBusy(true);
          setError("");
          try {
            onChange({ ...(await uploadImage(file, folder)), alt: image?.alt ?? "" });
          } catch (problem) {
            setError(problem instanceof Error ? problem.message : "The photo could not be uploaded.");
          } finally {
            setBusy(false);
          }
        }} />
        {image && !required && <button type="button" className="small-button small-button--danger" onClick={() => onChange(null)}>Remove photo</button>}
      </div>
      {busy && <small role="status">Uploading…</small>}
      {error && <small role="alert" className="notice">{error}</small>}
      {image && (
        <label className="field">
          Photo description
          <input value={image.alt} onChange={(event) => onChange({ ...image, alt: event.target.value })} />
          <small>Describes the photo for search engines and screen readers.</small>
        </label>
      )}
    </div>
  );
}

// A list of photos with captions.
export function GalleryField({ label, folder, value, onChange }: {
  label: string;
  folder: string;
  value: unknown;
  onChange: (images: SiteImage[]) => void;
}) {
  const images = Array.isArray(value) ? value.map(parseImage).filter((image) => image !== null) : [];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <fieldset className="field wide">
      <legend>{label}</legend>
      <div className="gallery-edit">
        {images.map((image, index) => (
          <div className="gallery-edit-item" key={`${image.src}-${index}`}>
            <Image className="admin-thumb" src={image.src} alt="" />
            <input aria-label={`Caption for photo ${index + 1}`} placeholder="Caption" value={image.alt} onChange={(event) => onChange(images.map((old, at) => (at === index ? { ...old, alt: event.target.value } : old)))} />
            <RowButtons index={index} count={images.length} label={`photo ${index + 1}`} onMove={(to) => onChange(move(images, index, to))} onRemove={() => onChange(images.filter((_, at) => at !== index))} />
          </div>
        ))}
      </div>
      <input type="file" multiple accept="image/png,image/jpeg,image/webp" aria-label={`Add photos to ${label.toLowerCase()}`} disabled={busy} onChange={async (event) => {
        const files = [...(event.target.files ?? [])];
        event.target.value = "";
        if (!files.length) return;
        setBusy(true);
        setError("");
        try {
          const added: SiteImage[] = [];
          for (const file of files) added.push(await uploadImage(file, folder));
          onChange([...images, ...added]);
        } catch (problem) {
          setError(problem instanceof Error ? problem.message : "The photo could not be uploaded.");
        } finally {
          setBusy(false);
        }
      }} />
      {busy && <small role="status">Uploading…</small>}
      {error && <small role="alert" className="notice">{error}</small>}
    </fieldset>
  );
}

export function AdminPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <>
      <header>
        <h1>{title}</h1>
        <p>{intro}</p>
      </header>
      {children}
    </>
  );
}

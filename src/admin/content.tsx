import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { z } from "zod";
import {
  aboutSchema, contactPageSchema, contactSchema, generalSchema, homeSchema, policies, policySchema,
} from "@/store/site-types";
import { adminDb, type Entry } from "./db";
import { AdminPage, FieldEditor, type Field } from "./fields";

type Section = { id: string; title: string; intro: string; schema: z.ZodType<Entry>; fields: Field[] };

const pair = (itemLabel: string, first: [string, string], second: [string, string]): Pick<Extract<Field, { type: "items" }>, "itemLabel" | "fields"> => ({
  itemLabel,
  fields: [
    { key: first[0], label: first[1], type: "text" },
    { key: second[0], label: second[1], type: "textarea" },
  ],
});

const settingSections: Section[] = [
  {
    id: "contact", title: "Contact info", intro: "Shown in the header, footer and on the Contact page. Leave a field empty to hide it.", schema: contactSchema,
    fields: [
      { key: "email", label: "Email address", type: "text" },
      { key: "phone", label: "Phone number", type: "text", hint: "Include the country code, for example +1 (929) 653-6724." },
      { key: "whatsapp", label: "WhatsApp number", type: "text", hint: "Include the country code." },
      { key: "hours", label: "Opening hours", type: "text" },
      { key: "address", label: "Address", type: "textarea" },
      { key: "facebook", label: "Facebook link", type: "text" },
      { key: "instagram", label: "Instagram link", type: "text" },
    ],
  },
  {
    id: "general", title: "Site-wide", intro: "Offers and order rules used across the site.", schema: generalSchema,
    fields: [
      { key: "discount", label: "Discount shown on products (%)", type: "number", hint: "Use 0 to hide the discount badge." },
      { key: "minimumOrder", label: "Minimum order (pieces)", type: "number", hint: "The quote form refuses smaller quantities. Update the FAQ text to match." },
      { key: "turnaround", label: "Turnaround text", type: "text", wide: true },
      { key: "announcements", label: "Announcement bar texts", type: "list" },
    ],
  },
];

const pageSections: Section[] = [
  {
    id: "home", title: "Home", intro: "Texts on the home page.", schema: homeSchema,
    fields: [
      { key: "heroTitle", label: "Headline", type: "text" },
      { key: "heroAccent", label: "Headline, highlighted line", type: "text" },
      { key: "heroText", label: "Text under the headline", type: "textarea" },
      { key: "trust", label: "Short promises under the buttons", type: "list" },
      { key: "benefits", label: "Benefits", type: "list", hint: "Shown in the moving band and under “Why choose Pachivo?”." },
      { key: "steps", label: "How it works", type: "items", ...pair("step", ["title", "Title"], ["text", "Text"]) },
      {
        key: "figures", label: "Figures", type: "items", itemLabel: "figure",
        fields: [
          { key: "label", label: "Label", type: "text" },
          { key: "value", label: "Number", type: "number" },
          { key: "suffix", label: "Sign after the number", type: "text" },
        ],
      },
      { key: "faqs", label: "FAQs", type: "items", ...pair("question", ["question", "Question"], ["answer", "Answer"]) },
      { key: "ctaTitle", label: "Quote banner title", type: "text" },
      { key: "ctaText", label: "Quote banner text", type: "text" },
      { key: "reviewsNote", label: "Note under the reviews heading", type: "text", wide: true, hint: "Leave empty once the reviews are real." },
    ],
  },
  {
    id: "about", title: "About", intro: "Texts on the About Us page.", schema: aboutSchema,
    fields: [
      { key: "title", label: "Page title", type: "text" },
      { key: "intro", label: "Intro", type: "text" },
      { key: "story", label: "Story", type: "textarea", hint: "Leave an empty line between paragraphs." },
      { key: "capabilities", label: "Capabilities", type: "items", ...pair("capability", ["title", "Title"], ["text", "Text"]) },
    ],
  },
  {
    id: "contact", title: "Contact", intro: "Texts on the Contact Us page. Contact details are under Settings.", schema: contactPageSchema,
    fields: [
      { key: "title", label: "Page title", type: "text" },
      { key: "intro", label: "Intro", type: "textarea" },
      { key: "formTitle", label: "Form title", type: "text" },
      { key: "formText", label: "Text above the form", type: "text" },
    ],
  },
  ...policies.map(({ slug, title }): Section => ({
    id: `policy-${slug}`, title, intro: `Text of the ${title} page.`, schema: policySchema,
    fields: [
      { key: "intro", label: "Intro", type: "textarea" },
      { key: "sections", label: "Sections", type: "items", ...pair("section", ["heading", "Heading"], ["body", "Text"]) },
    ],
  })),
];

function SectionForm({ section, saved, onSave }: { section: Section; saved: Entry; onSave: (value: Entry) => Promise<void> }) {
  const [value, setValue] = useState<Entry>(saved);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  // `saved` is rebuilt on every render, so follow its contents rather than its identity.
  const savedText = JSON.stringify(saved);
  useEffect(() => setValue(JSON.parse(savedText) as Entry), [savedText]);

  return (
    <form className="admin-card" onSubmit={async (event) => {
      event.preventDefault();
      setStatus("saving");
      try {
        await onSave(section.schema.parse(value));
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    }}>
      <h2>{section.title}</h2>
      <p>{section.intro}</p>
      <FieldEditor fields={section.fields} value={value} onChange={(next) => { setValue(next); setStatus("idle"); }} />
      <div className="admin-actions">
        <button className="button" type="submit" disabled={status === "saving"}>{status === "saving" ? "Saving…" : "Save changes"}</button>
        {status === "saved" && <span className="notice notice--ok" role="status">Saved. The site now shows these changes.</span>}
        {status === "error" && <span className="notice" role="alert">Could not save. Check that you are signed in as an admin and try again.</span>}
      </div>
    </form>
  );
}

function useStore(table: "site_settings" | "page_content", keyColumn: "key" | "page", valueColumn: "value" | "content") {
  const queryClient = useQueryClient();
  const router = useRouter();
  const rows = useQuery({
    queryKey: ["admin", table],
    queryFn: async () => {
      const { data, error } = await adminDb.from(table).select("*");
      if (error) throw error;
      return (data ?? []) as Entry[];
    },
  });
  const save = useMutation({
    mutationFn: async ({ id, value }: { id: string; value: Entry }) => {
      const { error } = await adminDb.from(table).upsert({ [keyColumn]: id, [valueColumn]: value });
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", table] });
      await queryClient.invalidateQueries({ queryKey: ["site"] });
      await router.invalidate();
    },
  });
  const saved = (id: string, schema: z.ZodType<Entry>) => schema.parse(rows.data?.find((row) => row[keyColumn] === id)?.[valueColumn] ?? {});
  return { rows, saved, save: (id: string) => (value: Entry) => save.mutateAsync({ id, value }) };
}

export function SettingsAdmin() {
  const { rows, saved, save } = useStore("site_settings", "key", "value");
  return (
    <AdminPage title="Settings" intro="Contact details and site-wide options.">
      {rows.isPending && <p role="status">Loading…</p>}
      {rows.isError && <p className="notice" role="alert">Settings could not be loaded.</p>}
      {rows.data && settingSections.map((section) => (
        <SectionForm key={section.id} section={section} saved={saved(section.id, section.schema)} onSave={save(section.id)} />
      ))}
    </AdminPage>
  );
}

export function PagesAdmin() {
  const { rows, saved, save } = useStore("page_content", "page", "content");
  const [active, setActive] = useState("home");
  const section = pageSections.find(({ id }) => id === active) ?? pageSections[0];

  return (
    <AdminPage title="Page texts" intro="Choose a page, change its texts and save.">
      <div className="admin-toolbar">
        <div className="admin-tabs" role="group" aria-label="Pages">
          {pageSections.map(({ id, title }) => (
            <button type="button" className="small-button" key={id} aria-pressed={id === active} onClick={() => setActive(id)}>{title}</button>
          ))}
        </div>
      </div>
      {rows.isPending && <p role="status">Loading…</p>}
      {rows.isError && <p className="notice" role="alert">Page texts could not be loaded.</p>}
      {rows.data && section && <SectionForm key={section.id} section={section} saved={saved(section.id, section.schema)} onSave={save(section.id)} />}
    </AdminPage>
  );
}

<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (PACHIVO storefront)

- Storefront UI lives under `src/store/`, admin screens under `src/admin/`; route files in `src/routes/` stay thin and import from them. Why: one place per concern.
- Editable content (contact info, site-wide values, page texts, products, portfolio, reviews) lives in the Supabase tables `site_settings`, `page_content`, `products`, `portfolio_items`, `reviews`, never in code. Shapes and fallbacks are the zod schemas in `src/store/site-types.ts`. Why: the client edits everything in the admin panel.
- Public pages read content once in the `__root.tsx` loader through `getSiteData` (`src/lib/site.functions.ts`) and `useSite()`; routes needing it in `head()` call `context.queryClient.fetchQuery(siteQueryOptions)`. Why: one cached read, server-rendered.
- The store header and footer render in `__root.tsx` for every page except `/admin`, `/auth` and `/reset-password`. Why: they must never go missing on a page again.
- Admin writes go from the browser Supabase client and are enforced by RLS (`has_role(auth.uid(), 'admin')`); `/admin` sits under `src/routes/_authenticated/`. Why: the database, not the UI, is the security boundary.
- Styling is the site's own plain CSS in `src/styles.css` on the tokens in `:root` (class names like `.button`, `.catalog-grid`), not shadcn tokens or utility classes. Why: one hand-written design system.
- Animations use GSAP through `Reveal`, `Stagger` and `useMotion` in `src/store/motion-effects.tsx`, loaded in the browser only and skipped for reduced motion. Why: keeps GSAP off the server and respects visitors' settings.
- Static images are served from `public/` (`/images/...`, `/icons/...`); admin uploads go to the private `site-media` bucket and are served by `/api/public/media/$`. Why: the workspace blocks public buckets.
- Quote and contact forms POST to `/api/quotes` and `/api/contact`, which email through the client's SMTP mailbox (`src/lib/mail.server.ts`, `SMTP_PASSWORD` secret). Rules are covered by `src/test/quote-request.test.ts` and `src/test/contact-request.test.ts`. Why: the client keeps their own mailbox; do not switch providers unasked.

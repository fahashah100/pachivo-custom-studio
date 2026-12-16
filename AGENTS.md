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

## Project rules (PACHIVO storefront, imported from a Next.js site)

- Storefront code mirrors the original `app/` folder under `src/store/`; route files in `src/routes/` stay thin and import from it. Why: keeps the imported site recognisable and content easy to find.
- Content lives in `src/store/products/catalog.ts`, `catalog-sections.ts`, `jackets.ts`, `hasho-images.json`, `src/store/store-details.tsx`, `src/store/policies/copy.ts`, `src/store/home.tsx` and the figures in `src/routes/index.tsx`. Why: single source for each piece of copy.
- Styling is the site's own plain CSS in `src/styles.css` (class names like `.button`, `.catalog-grid`), not shadcn tokens; `--background`, `--foreground` and `--muted` are the site's own variables. The shadcn `src/components/ui` kit was removed. Why: the imported design must stay pixel-faithful.
- Images, icons and favicons are served from `public/` at their original URLs (`/images/...`, `/icons/...`); render them with `src/store/image.tsx`. In-app links use `AppLink` from `src/store/link.tsx` with plain path strings. Why: content files reference these paths as data.
- Quote requests POST to `/api/quotes` (`src/routes/api/quotes.ts`), handled by `src/lib/quote-request.server.ts`, which emails through the client's SMTP mailbox with Nodemailer using the `SMTP_PASSWORD` secret (`SMTP_HOST`/`SMTP_PORT` optional). Rules are covered by `src/test/quote-request.test.ts`. Why: the client keeps their own mailbox; do not switch providers unasked.

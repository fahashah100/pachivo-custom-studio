# PACHIVO redesign, new pages and admin panel

## What was checked
- Product and catalog pages show a cut-down header (logo plus one "Catalog" link) and a footer without the brand, menu or contact block.
- Policy pages show a text-only "PACHIVO" header and a footer with only the policy links.
- The 404 page has no header or footer at all.
- Only the home page has the full menu, and its links (About, Contact) only scroll within the home page.
- The site's database is empty; all content currently lives in code files, so nothing is editable without a developer.

## 1. One header and footer on every page
- Build a single site header (logo, Home, Products, Portfolio, About, Contact, phone, "Get a quote" button) and a single full footer (brand, product links, page links, contact details, social links, payment badges, policies).
- Use them on every page: home, catalog, patches, product pages, policies, new pages and 404.
- Sticky header that shrinks on scroll; slide-in menu on phones.
- The "Get a quote" form opens from the header on any page, not only the home page.

## 2. Full redesign (US-market look)
Direction, drawn from the two references (Hasho's bold "concept to creation" hero, Panther Patch's trust-first layout):
- Palette: warm off-white background, deep ink for text, one strong varsity-red accent for buttons and highlights. Logo stays.
- Type: bold condensed display headings with a clean sans body font.
- Home page order: hero with headline, two buttons and trust line (minimum order, turnaround, free shipping) -> scrolling benefits ticker -> product categories -> "How it works" in 4 steps (send artwork, free mockup, approve, delivered) -> portfolio preview -> figures -> reviews -> business quote banner -> FAQs.
- Catalog and product pages restyled to match: larger photos, clearer specs, quote button always in reach.
- GSAP animations: hero text and image entrance, sections revealing on scroll, animated counters, moving ticker, hover lift on cards, smooth menu. Motion is reduced automatically for visitors who turn animations off.
- Checked on desktop, tablet and phone.

## 3. New pages
- **Portfolio** (`/portfolio`): grid of boxes with photo, title and category, with category filter. No inner pages. Starts with photos from the Instagram account the client named (instagram.com/hasho_embroidery_); the client adds, changes or removes boxes in the admin panel.
- **About Us** (`/about`): story, what PACHIVO makes, capabilities, figures, quote banner.
- **Contact Us** (`/contact`): email, phone, WhatsApp, address, social links, hours, and a contact form that emails the same support mailbox as quotes.
- All three added to the menu, footer and sitemap, each with its own title and description for Google.

## 4. Admin panel (`/admin`)
Sign-in protected; only accounts marked as admin can enter. Sections:
- **Contact info**: email, phone, WhatsApp, address, Facebook, Instagram, opening hours. Shown site-wide.
- **Site-wide**: announcement bar texts, discount percentage, minimum order, turnaround text.
- **Page texts**: Home (hero, benefits, figures, FAQs), About, Contact, the four policy pages.
- **Products**: add, edit, remove and reorder patches, jackets and apparel; names, descriptions, options and photos.
- **Portfolio**: add, edit, remove and reorder boxes (photo, title, category).
- **Reviews**: add, edit, remove reviews with name, text, rating and optional photo.
- Simple forms with save buttons and image upload; changes appear on the site right after saving.

All current content is carried over into the database first, so the site looks complete on day one and nothing is lost.

## Build order
1. Shared header/footer on all pages (fixes the disappearing header and footer straight away).
2. Database, content carry-over and admin sign-in.
3. Site reads its content from the database.
4. Redesign and GSAP animations.
5. Portfolio, About and Contact pages.
6. Admin panel screens.
7. Check every page on desktop and phone, test quote and contact forms, run tests.

## Needed from the client
- Email address for the first admin account.
- Real business address: the site starts with the placeholder "ABC Street, 123", which the client replaces in the admin panel.
- New Spacemail mailbox password, entered in the secure form (quote and contact emails cannot send until then).
- Portfolio photos: I will try to collect them from the Instagram account. Instagram often blocks automatic collection; if it does, the client sends the photos as files or uploads them in the admin panel.
- Confirmation that PACHIVO may show Hasho Embroidery's Instagram work as its own portfolio (the account carries a different brand name).
- Real customer reviews, added through the admin panel.

## Suggestions to make the site better
- Replace the example reviews (currently labelled "fictional") with real Google reviews and a link to the Google profile; this matters a lot to US buyers.
- Add a "How it works" section and a free digital mockup promise, like both references.
- Show starting prices or a simple price estimator; Panther Patch leads with this.
- Add a floating WhatsApp / call button on phones.
- Save every quote request in the admin panel as well as emailing it, so no lead is lost if an email fails.
- Add a share image and business details for Google (rich results), and connect Google Analytics / Search Console.
- Add a size and backing guide for patches, and a jacket size chart.
- Confirm which figure is right: "10,000+ happy customers" (current) or "500+" (old live site).
- Point pachivo.co at the new site once approved.

## Technical details
- Layout: move the header/footer into one pathless layout route wrapping all storefront routes; remove per-route headers in `products.tsx`, `policies.$policy.tsx`, `home.tsx`, `not-found.tsx`. Quote dialog lifted into the layout via context.
- Styling stays as the site's own CSS in `src/styles.css` with new tokens; add `gsap` (ScrollTrigger) and replace the Framer Motion helpers in `src/store/motion-effects.tsx` behind the same `Reveal`/`Motion*` API, loaded client-side only.
- Database (connected Supabase): `site_settings` (key/JSON), `page_content` (page, section, JSON), `product_categories`, `products`, `product_images`, `portfolio_items`, `reviews`, `user_roles` with `has_role()`; RLS: public read, admin-only write. Public bucket `site-media` for uploads, admin-only write.
- Seed migration generated from `catalog.ts`, `catalog-sections.ts`, `jackets.ts`, `hasho-images.json`, `store-details.tsx`, `policies/copy.ts`, `home.tsx`; existing `/images/...` paths kept as-is.
- Public pages load content through server functions in route loaders (SSR, cached with TanStack Query); admin uses Supabase Auth with a guarded `/admin` route and role check server-side.
- Contact form posts to a new `/api/contact` route reusing `quote-request.server.ts` mail transport (same Spacemail mailbox, `SMTP_PASSWORD`).
- Tests: keep quote rules; add tests for contact-form validation and admin-only write checks. Update AGENTS.md rules for the new content source and styling direction.

## Optional ideas
- Quote inbox table (`quote_requests`) for the "save every quote" suggestion.
- Price estimator table for starting prices.

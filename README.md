# Pachivo Custom Studio

Import this existing project into Lovable. The client had it built by someone else and now wants us to make changes and amendments to the website. The complete project is uploaded in 3 batches (zip files) because of the file upload limit; together they form one project.

Project details from inspection: PACHIVO, a B2B storefront for custom patches and jackets (pachivo.co). Next.js 16 + React 19 + Tailwind 4 + Framer Motion, previously deployed on Vercel. Pages: homepage, products listing, /products/patches, /products/[slug] product pages, /policies/[policy] (privacy, terms, shipping, returns), sitemap and robots. Quote dialog with up to 3 PNG/JPG/WebP/PDF design uploads (3 MB total) posting to app/api/quotes/route.ts, which validates and emails the quote via Nodemailer through Spacemail SMTP (mail.spacemail.com, port 465) to support@pachivo.co. Content lives in app/products/catalog.ts, catalog-sections.ts, jackets.ts, hasho-images.json, app/store-details.tsx and app/page.tsx. Images are in public/images.

Ignore node_modules/, .next/, .vercel/, .qa/ and anti-slop/ (build output, dependencies and old QA screenshots). The .env.local file contains the live SMTP mailbox password: do not use, copy, store or echo that value. The user will change that password; request the SMTP password as a secret through your secure secrets flow and never return its value in chat.

Keep the site's design, content, images, routes and behaviour as they are now, and move the quote email route to a backend function that keeps using the same Spacemail mailbox. Verify the imported app builds, previews and matches the original before finishing.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e75f1f0c-1c13-4cac-9ea5-9d9706889794).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

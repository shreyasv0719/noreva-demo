# NOREVA

A Next.js clothing storefront and studio dashboard.

## Local development

Use the Node.js version supported by the installed Next.js release and install dependencies.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. The catalogue can fall back to local products when Supabase is unavailable. Live stock is then unverified and checkout progression remains disabled.

## Checks and production build

```bash
npx tsc --noEmit --incremental false
npm run lint
node --test tests/*.test.mjs
npm run build
npm run start
```

## Configuration

Environment values belong in the local environment or deployment platform, outside source control.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public site origin for canonical URLs, sitemap and social previews. Defaults to localhost for local development. |
| `NEXT_PUBLIC_SUPABASE_URL` | Existing Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Existing public catalogue client key. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional business contact number. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Optional site verification value. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Email provider and sender configuration for contact delivery. |
| `CONTACT_EMAIL` | Contact inbox. Falls back to `ADMIN_NOTIFICATION_EMAIL` when absent. |

Supabase account and admin access, Google sign-in, and Razorpay configuration require independent review by the responsible developer. Payment processing and persistent admin product changes are outside the current preview workflow. No credentials or provider settings were changed in this development pass.

## Current functionality

- Catalogue browsing, search, wishlist and cart use the existing catalogue and local fallback.
- Product and stock labels reflect product-level inventory. Size and colour choices do not have separate stock counts.
- Admin product forms, archive controls and fulfilment controls are local previews. They do not write to the database. Local image files are previewed in the browser only.
- Account address edits and checkout address selection are previews. Existing order history and detail views remain read-only.
- The contact form can deliver through the configured email provider. Order confirmation, shipping and delivery templates are prepared; automatic sending is not connected.
- Checkout is a preview. It does not create orders or process payments.

## Vercel preparation

Use the Next.js project preset and `npm run build`. Supply the applicable environment values through the deployment platform and set the public site origin when it is known. Run the checks above and verify catalogue, account, preview and contact behavior in an approved test environment before release.

## Outstanding launch work

The responsible developer must complete and independently verify the authentication, authorization, database permissions, persistent management, checkout and payment integrations. Production email delivery and business contact details also need verification. No deployment is performed by this repository task.

# NOREVA

A Next.js storefront and studio dashboard for the NOREVA clothing catalogue.

## Local development

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Run the checks with

```bash
npx tsc --noEmit --incremental false
npm run lint
node --test tests/*.test.mjs
npm run build
npm run start
```

## Current scope

The storefront includes catalogue browsing, search, wishlist and cart. The checkout remains a preview. Admin product forms preview changes locally and do not persist them. Order and customer views depend on available catalogue and account services.

Contact enquiries use the configured email provider. The form reports an unavailable service when delivery cannot be completed. Fulfilment email templates are prepared for future order-status integration and are not sent automatically.

## Deployment preparation

The application uses the following non-secret configuration names. Values belong in the deployment environment, never in source control.

- `NEXT_PUBLIC_SITE_URL` for canonical URLs.
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for the existing catalogue integration.
- `NEXT_PUBLIC_WHATSAPP_NUMBER` for the storefront contact link.
- `EMAIL_FROM`, `RESEND_API_KEY`, and `CONTACT_EMAIL` for contact delivery. The existing `ADMIN_NOTIFICATION_EMAIL` is used as the contact inbox when `CONTACT_EMAIL` is absent.
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` is optional.

Authentication and payment provider configuration require independent review before launch. Payment processing and persistent admin changes are not enabled by this work.

For Vercel, use the Next.js project preset and the repository's `npm run build` command. Check the production build and preview deployment before any public release. Local environment files are excluded by the repository's Git ignore rules.

No deployment is performed by these instructions.

# Architecture

## Initial stack
Astro + TypeScript, static output, and local version-controlled data. Public content should be present in delivered HTML and crawlable without client-side rendering.

## Data boundaries
- Taxonomy and editorial metadata live in `src/data/`.
- Product records need stable IDs and source provenance.
- Merchant offers are separate from product identity.
- Offers identify merchant, market, currency, destination URL, verification time, and approval status.
- Never conflate specifications with merchant claims or offers.
- Never commit credentials, API keys, or secrets.

## Product publication requirements
Record manufacturer and canonical identity, model/variant identifiers, source URLs, checked timestamps, market/locale, missing fields, and editorial status. Missing evidence remains missing; do not estimate plausible values.

## Redirect safety
The future `/go/:offerId` route is approval-gated. Unknown, expired, disabled, or unapproved IDs must not redirect. Validate targets against an explicit merchant-domain allowlist to prevent open redirects.

## SEO
Use static HTML, production canonical URLs only after origin configuration, sitemap entries only for published routes, and structured data only when it matches visible page content. Never fabricate review stars, aggregate ratings, prices, or availability markup.

## Excluded until approved
Paid APIs, subscriptions, hosted databases, Firebase, Supabase, analytics trackers, ad networks, and domain purchases.
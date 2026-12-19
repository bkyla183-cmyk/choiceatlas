# ChoiceAtlas Architecture

## Product direction
An English-first global product research and comparison platform. The initial build prioritizes a trustworthy editorial foundation, useful taxonomy, fast static pages, and market-aware product/offer data. It is not a live store and must not imply active affiliate partnerships.

## Stack and delivery
- Astro + TypeScript, static output, local version-controlled data.
- Public content must be present in delivered HTML and crawlable without client-side rendering.
- Avoid heavy client frameworks and third-party font, analytics, or advertising requests by default.
- Category search is a progressive client-side enhancement: the full category directory is present in static HTML, and a `?q=` URL is restored and filtered after page load. It is not server-rendered per query on static hosting; do not describe it as server-side search.
- Node.js 22+; CI runs Astro checks and a production build.
- Configure the real production origin only after a domain is approved. Do not emit placeholder canonicals or a sitemap for an invented domain.

## Data boundaries
- `src/data/categories.ts`: navigation taxonomy only.
- `src/data/catalog.ts`: typed product evidence and merchant-offer contracts with freshness and approval checks.
- `src/data/markets.ts`: candidate market registry; all markets remain research-only until merchant and legal coverage is verified.
- Product records retain stable IDs, brand/model/variant, source URLs, source publisher, market, evidence type, checked timestamps, and editorial status.
- Merchant offers are separate from product identity and retain merchant, market, currency, price timestamp, destination, affiliate destination, verification, and approval state.
- Empty product and offer arrays are intentional until real records are researched.
- Never conflate manufacturer specifications, independent findings, editorial analysis, and merchant claims.
- Never commit credentials, API keys, or secrets.

## Publication and trust gates
- A product is not publishable without original useful analysis and traceable current evidence.
- Hands-on testing requires a named tester, date, and method. Desk research must never be described as physical testing.
- Scores require a methodology version, category-specific criteria, weights, and evidence.
- Empty taxonomy detail pages remain noindex until meaningful research is published.
- Affiliate relationships are disclosed and cannot determine editorial conclusions.

## Redirect safety
The future `/go/:offerId` route is approval-gated. Unknown, pending, expired, paused, or unapproved IDs must not redirect. Validate HTTPS targets against an explicit merchant-domain allowlist and reject credentials or unknown hosts to prevent open redirects.

## SEO and accessibility
- Static HTML, unique page titles/descriptions, canonical URLs only after origin configuration, and sitemap only for real public routes.
- Structured data must exactly match visible content. Never fabricate review stars, aggregate ratings, prices, or availability.
- Use semantic headings, keyboard-accessible controls, visible focus, reduced-motion support, and responsive layouts.
- Do not index thin category detail pages before they contain useful original content.

## Excluded until explicitly approved
Paid APIs, subscriptions, hosted databases, Firebase, Supabase, analytics trackers, ad networks, domain purchases, and paid data feeds.


## Competitive benchmark
See `docs/competitive-benchmark.md` for documented patterns from Wirecutter, RTINGS, and Tom's Guide, and how ChoiceAtlas adapts them without claiming equivalent testing resources.

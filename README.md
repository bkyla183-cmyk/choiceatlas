# ChoiceAtlas

**Smarter Choices. Better Buys.**

An independent, English-first product research and comparison platform. The project is in development and is not yet a launched affiliate website.

## Principles
- Independent repository and project; never combine with Numeriq or PDFQuick.
- No Firebase, Supabase, paid APIs, subscriptions, or paid data feeds without explicit approval.
- Never fabricate prices, ratings, review counts, specifications, tests, availability, merchants, or commissions.
- Separate product identity from market-specific merchant offers.
- Disclose affiliate relationships and keep them separate from editorial conclusions.
- Build, validate, and audit before domain purchase or launch.

## Technology
Astro + TypeScript, static HTML generation, and version-controlled local data. No database or external data service is required for the initial build.

## Local development
Requires Node.js 22+.

```bash
npm install
npm run dev
npm run check
npm run build
npm run verify:build
npm run preview
```

Set `PUBLIC_SITE_URL` to the canonical HTTPS origin before building so canonical URLs and the sitemap are generated consistently. CI uses `https://choiceatlas.example` as a reserved test fixture only; never use that fixture as a live production URL.

## Structure
- `src/pages/`: public routes
- `src/layouts/`: shared layout and metadata
- `src/data/categories.ts`: navigational taxonomy
- `src/data/catalog.ts`: evidence-first product and merchant-offer contracts, freshness gates, and image-rights metadata
- `src/data/comparisons.ts`: evidence-gated comparison records
- `src/pages/products/[slug].astro` and `src/pages/compare/[slug].astro`: static research page templates
- `src/styles/`: responsive design system
- `docs/`: architecture, editorial standards, market research, affiliate readiness, SEO/content roadmap, hosting decision, and pre-launch release gates
- `.github/workflows/ci.yml`: automated checks on pushes and pull requests

Empty product and offer arrays are intentional. No product is reviewed, ranked, or tested until its evidence and editorial record exist.

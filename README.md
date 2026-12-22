# ChoiceAtlas

**Smarter Choices. Better Buys.**

An independent, English-first research and comparison platform covering physical products, AI tools, financial operations software, and business software. The project is in development and is not yet a launched affiliate website.

## Research pillars
- Product comparisons: electronics, home, beauty, sports, automotive, baby and kids, fashion, office, hobbies, and pet supplies.
- AI tools: writing, research, image/video, voice, coding, agents, automation, translation, and productivity.
- Financial tools: business accounts, international payments, cards, expenses, invoicing, accounting, payroll, tax software, and reporting.
- Business software: CRM, SEO, marketing, project management, e-commerce, customer support, security, storage, and analytics.

## Principles
- Independent repository and project; never combine with Numeriq or PDFQuick.
- No Firebase, Supabase, paid APIs, subscriptions, or paid data feeds without explicit approval.
- Never fabricate prices, ratings, review counts, specifications, tests, availability, merchants, programme acceptance, or commissions.
- Separate product identity from market-specific merchant offers.
- Disclose affiliate relationships and keep them separate from editorial conclusions.
- Never allow commission size to affect product scoring or recommendations.
- Financial tools coverage is informational software comparison, not personalized financial or investment advice.
- Build, validate, and audit before domain purchase or launch.

## Technology
Astro + TypeScript, static HTML generation, and version-controlled local data. No database or external data service is required for the initial build.

## Local development
Requires Node.js 22+.

```bash
npm install
npm run dev
npm run check
npm test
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
- `docs/ai-fintech-affiliate-research.md`: official programme terms and commission research snapshot
- `docs/expansion-roadmap.md`: new pillars, software evidence model, and publishing sequence
- `docs/`: architecture, editorial standards, competitive benchmark, SEO/content roadmap, hosting decision, and pre-launch release gates
- `.github/workflows/ci.yml`: automated checks on pushes and pull requests

Empty product and offer arrays are intentional. No product or software service is reviewed, ranked, or tested until its evidence and editorial record exist.

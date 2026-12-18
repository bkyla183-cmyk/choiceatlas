# ChoiceAtlas

**Smarter Choices. Better Buys.**

An independent, English-first product research and comparison platform. The project is in development and is not yet a launched affiliate website.

## Principles
- Independent repository and project; do not combine with Numeriq or PDFQuick.
- No Firebase, Supabase, paid APIs, subscriptions, or paid data feeds without explicit approval.
- Never fabricate prices, ratings, review counts, specifications, tests, availability, merchants, or commissions.
- Separate product identity from market-specific merchant offers.
- Disclose affiliate relationships and keep them separate from editorial conclusions.
- Build, validate, and audit before domain purchase or launch.

## Technology
Astro + TypeScript with static HTML generation and version-controlled local data. No database or external data service is required for the initial build.

## Local development
Requires Node.js 22+.

```bash
npm install
npm run dev
npm run check
npm run build
npm run preview
```

## Structure
- `src/pages/`: public routes
- `src/layouts/`: shared layout and metadata
- `src/data/`: taxonomy and local content
- `src/styles/`: responsive design system
- `docs/`: architecture and editorial standards

See `docs/architecture.md` and `docs/editorial-standards.md`.
# Pre-launch completion gates

This checklist is intentionally separate from public-facing policy pages. Do not publish assumptions as facts.

## 1. Production identity and infrastructure
- [ ] Choose and register the production domain.
- [ ] Confirm the hosting provider and configure the production deployment target. Current researched recommendation: Cloudflare Pages Free; see `docs/hosting-decision.md`. This is not yet connected or deployed.
- [ ] Set `PUBLIC_SITE_URL` to the purchased canonical HTTPS origin in the production host and verify redirects to one preferred host. CI currently uses `https://choiceatlas.example` only as a reserved test fixture; it is not a live domain.
- [ ] Verify TLS, HSTS policy at the host, compression, cache headers, 404 handling, and trailing-slash redirects.
- [ ] Verify production `/robots.txt` and `/sitemap.xml`; submit the sitemap to search tools only after the public site is ready.
- [ ] Confirm the deployed commit matches the CI-tested main commit.

## 2. Privacy and data protection
- [ ] Inventory every data flow: hosting logs, analytics, cookies, forms, affiliate tracking, embedded media, advertising, and third-party scripts.
- [ ] Record the actual provider, data categories, purpose, retention, processor/subprocessor, and international transfer for each flow.
- [ ] Decide whether analytics, advertising, or non-essential cookies will be used. Keep them disabled until the relevant notice and consent controls are implemented where required.
- [ ] Prepare a privacy notice that matches the actual deployed configuration and applicable jurisdictions; do not reuse the current draft unchanged.
- [ ] Add a working privacy contact and a process for data-rights requests where applicable.
- [ ] Test the notice and consent behaviour on mobile and desktop.

## 3. Contact and accountability
- [ ] Establish a monitored public contact channel controlled by the publisher.
- [ ] Verify delivery and response handling; do not publish an unmonitored address.
- [ ] Add the appropriate publisher/business identification and jurisdictional disclosures after confirming the legal operating setup.
- [ ] Publish the Contact page only after the channel is tested.

## 4. Editorial readiness
- [ ] Publish original, useful buying guides that answer specific reader needs.
- [ ] For each product, verify exact model/variant, current specifications, at least two independent source publishers, image usage rights, strengths, limitations, and editorial verdict.
- [ ] Mark hands-on testing only when a dated, reproducible test record exists.
- [ ] Publish category-specific scoring methodology before displaying scores; weights must total 100% and each criterion needs evidence.
- [ ] Publish comparisons only when all compared products and every criterion have supporting evidence.
- [ ] Review safety-sensitive claims with appropriate authoritative sources and expert review when necessary.
- [ ] Add a corrections process and visible update dates.

## 5. Affiliate and merchant readiness
- [ ] Apply to each affiliate programme using the actual production domain and accurate publisher details.
- [ ] Do not claim an active partnership until accepted and verified.
- [ ] Confirm each programme's country eligibility, traffic/content rules, disclosure requirements, link rules, and payment/tax requirements.
- [ ] Verify each merchant destination and permitted tracking host.
- [ ] Verify market, currency, price timestamp, stock timestamp, shipping, returns, and product variant separately.
- [ ] Test every approved redirect and disclosure. Keep all markets disabled until each market's legal and merchant coverage is verified.

## 6. Technical release checks
- [ ] Generate and commit the npm lockfile from a clean Node.js 22 environment; review the resolved dependency tree and switch CI to `npm ci` only after the lockfile is committed.
- [ ] Run `npm run check`, `npm test`, `npm run build`, and `npm run verify:build` on the release commit.
- [ ] Confirm every indexable page has one unique title and canonical URL and appears in the sitemap; confirm every noindex route is excluded.
- [ ] Test all routes and internal links in the deployed production build.
- [ ] Test mobile widths, keyboard-only navigation, focus visibility, screen-reader labels, reduced motion, and contrast.
- [ ] Validate canonical URLs, robots directives, sitemap entries, structured data, Open Graph metadata, and 404 responses.
- [ ] Re-run the SEO build verifier with the exact production `PUBLIC_SITE_URL`; never ship the CI `.example` fixture as the canonical origin.
- [ ] Run performance checks on representative mobile connections; address oversized assets and layout shifts.
- [ ] Confirm no secrets, development placeholders, dead forms, empty ad files, or unapproved third-party scripts are deployed.
- [ ] Keep a rollback point and record the release commit.

## Current known blockers
- The domain has not been purchased and the recommended Cloudflare Pages host has not been connected or configured.
- The privacy page is explicitly a pre-launch draft and is noindex.
- The contact page has no verified monitored channel and is noindex.
- Product, comparison, and merchant-offer datasets are intentionally empty. No market or affiliate programme is active.
- Therefore the repository can be technically prepared, but legal, editorial, merchant, and live-production readiness cannot be certified from source code alone.

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path: string) => readFile(new URL(path, import.meta.url), "utf8");

test("pre-launch privacy and contact drafts stay out of search results", async () => {
  const [privacy, contact, sitemap] = await Promise.all([
    read("../src/pages/privacy.astro"),
    read("../src/pages/contact.astro"),
    read("../src/pages/sitemap.xml.ts")
  ]);
  assert.match(privacy, /indexable=\{false\}/);
  assert.match(privacy, /pre-launch draft/i);
  assert.match(contact, /indexable=\{false\}/);
  assert.match(contact, /does not claim that a monitored support channel is available/i);
  assert.doesNotMatch(sitemap, /path:\s*["']\/(?:privacy|contact)\//);
});

test("public affiliate disclosure is indexable and included in sitemap", async () => {
  const [disclosure, sitemap] = await Promise.all([
    read("../src/pages/affiliate-disclosure.astro"),
    read("../src/pages/sitemap.xml.ts")
  ]);
  assert.doesNotMatch(disclosure, /indexable=\{false\}/);
  assert.match(disclosure, /does not imply that any affiliate program or merchant partnership is currently active/i);
  assert.match(sitemap, /path:\s*["']\/affiliate-disclosure\//);
});

test("editorial standards explain testing and prevent commercial influence on rankings", async () => {
  const standards = await read("../src/pages/editorial-standards.astro");
  assert.match(standards, /Desk research/i);
  assert.match(standards, /Hands-on tested/i);
  assert.match(standards, /must never determine a score, ranking, or editorial verdict/i);
  assert.match(standards, /weights must be visible and total 100%/i);
});

test("public-facing search copy matches the implemented category search", async () => {
  const [home, directory] = await Promise.all([
    read("../src/pages/index.astro"),
    read("../src/pages/categories/index.astro"),
  ]);
  assert.match(home, /Search categories or topics/);
  assert.match(directory, /Search categories and topics/);
  assert.match(directory, /new URLSearchParams\(window\.location\.search\)/);
  assert.match(directory, /input\.value = queryFromUrl/);
  assert.match(directory, /input\.addEventListener\("input", filter\)/);
  assert.match(directory, /filter\(\);/);
});

test("shared layout publishes useful search metadata and accessibility defaults", async () => {
  const [layout, styles] = await Promise.all([
    read("../src/layouts/BaseLayout.astro"),
    read("../src/styles/global.css")
  ]);
  assert.match(layout, /"@type":"WebSite"/);
  assert.doesNotMatch(layout, /"@type":"SearchAction"/);
  assert.match(layout, /og:locale/);
  assert.match(layout, /twitter:description/);
  assert.match(layout, /Skip to content/);
  assert.match(styles, /--muted:#59697A/);
  assert.match(styles, /:focus-visible/);
  assert.match(styles, /@media print/);
});

test("original cat and dog guides are linked and included in the public sitemap", async () => {
  const [guides, sitemap, about] = await Promise.all([
    read("../src/pages/guides/index.astro"),
    read("../src/pages/sitemap.xml.ts"),
    read("../src/pages/about.astro")
  ]);
  for (const path of ["how-to-choose-cat-supplies", "how-to-choose-dog-supplies"]) {
    assert.ok(guides.includes(path));
    assert.ok(sitemap.includes(path));
  }
  assert.match(about, /Evidence before recommendations/i);
  assert.match(about, /Editorial independence and commercial relationships/i);
});

test("custom 404 page is helpful, noindex, and has no canonical target", async () => {
  const [notFound, layout] = await Promise.all([
    read("../src/pages/404.astro"),
    read("../src/layouts/BaseLayout.astro")
  ]);
  assert.match(notFound, /indexable=\{false\}/);
  assert.match(notFound, /canonicalPath=\{null\}/);
  assert.match(notFound, /Return to the homepage/);
  assert.match(layout, /canonicalPath\?:string\|null/);
});

test("merchant links carry a nearby affiliate disclosure and safe link attributes", async () => {
  const product = await read("../src/pages/products/[slug].astro");
  assert.match(product, /Some merchant links may be affiliate links/);
  assert.match(product, /href="\/affiliate-disclosure\//);
  assert.match(product, /rel="sponsored nofollow noopener noreferrer"/);
  assert.match(product, /opens in a new tab/);
});

test("thin category detail pages and the 404 route stay out of the index and sitemap", async () => {
  const [category, sitemap, notFound] = await Promise.all([
    read("../src/pages/categories/[slug].astro"),
    read("../src/pages/sitemap.xml.ts"),
    read("../src/pages/404.astro")
  ]);
  assert.match(category, /indexable=\{false\}/);
  assert.doesNotMatch(sitemap, /categories\/\$\{category\.slug\}/);
  assert.doesNotMatch(sitemap, /path:\s*["']\/404\//);
  assert.match(notFound, /indexable=\{false\}/);
});

test("production verifier enforces SEO indexability and sitemap consistency", async () => {
  const verifier = await read("../scripts/verify-build.mjs");
  assert.match(verifier, /missing robots meta directive/);
  assert.match(verifier, /noindex page is included in sitemap/);
  assert.match(verifier, /indexable page is missing from sitemap/);
  assert.match(verifier, /duplicate canonical URL/);
  assert.match(verifier, /duplicate title/);
  assert.match(verifier, /404\.html: must be noindex/);
});

test("pet buying guides cite authoritative food and travel references", async () => {
  const [cats, dogs] = await Promise.all([
    read("../src/pages/guides/how-to-choose-cat-supplies.astro"),
    read("../src/pages/guides/how-to-choose-dog-supplies.astro")
  ]);
  for (const guide of [cats, dogs]) {
    assert.match(guide, /fda\.gov\/animal-veterinary/);
    assert.match(guide, /avma\.org\/resources-tools/);
    assert.match(guide, /Rules and product standards differ by country/i);
  }
});

test("affiliate application research records official sources and blocks premature signup", async () => {
  const readiness = await read("../docs/affiliate-readiness.md");
  assert.match(readiness, /Do not submit an application yet/i);
  assert.match(readiness, /three qualifying sales within the first 180 days/i);
  assert.match(readiness, /Awin publisher requirements/i);
  assert.match(readiness, /No application, payment, subscription/i);
});

test("SEO build verifier uses one configurable HTTPS origin instead of a fixed production domain", async () => {
  const [verifier, workflow, astroConfig] = await Promise.all([
    read("../scripts/verify-build.mjs"),
    read("../.github/workflows/ci.yml"),
    read("../astro.config.mjs")
  ]);
  assert.match(verifier, /process\.env\.PUBLIC_SITE_URL\?\.trim\(\)/);
  assert.match(verifier, /configuredUrl\.protocol !== "https:"/);
  assert.match(workflow, /env:\s+PUBLIC_SITE_URL: https:\/\/choiceatlas\.example/);
  assert.match(astroConfig, /process\.env\.PUBLIC_SITE_URL/);
});

test("new cat litter and dog vehicle-safety guides are original, linked, and sitemap-indexed", async () => {
  const [hub, sitemap, cats, dogs] = await Promise.all([
    read("../src/pages/guides/index.astro"),
    read("../src/pages/sitemap.xml.ts"),
    read("../src/pages/guides/how-to-choose-cat-litter.astro"),
    read("../src/pages/guides/how-to-choose-dog-car-safety.astro")
  ]);
  assert.ok(hub.includes("how-to-choose-cat-litter"));
  assert.ok(hub.includes("how-to-choose-dog-car-safety"));
  assert.ok(sitemap.includes("how-to-choose-cat-litter"));
  assert.ok(sitemap.includes("how-to-choose-dog-car-safety"));
  assert.match(cats, /Cornell Feline Health Center/);
  assert.match(cats, /AAFP and ISFM/);
  assert.match(dogs, /American Veterinary Medical Association/);
  assert.match(dogs, /crash-testing claims/);
  const [catHub, dogHub] = await Promise.all([
    read("../src/pages/guides/how-to-choose-cat-supplies.astro"),
    read("../src/pages/guides/how-to-choose-dog-supplies.astro")
  ]);
  assert.match(catHub, /href="\/guides\/how-to-choose-cat-litter\//);
  assert.match(dogHub, /href="\/guides\/how-to-choose-dog-car-safety\//);
  assert.match(dogHub, /href="\/guides\/how-to-read-pet-food-labels\//);
});

test("pet food label guide is discoverable and uses FDA and AAFCO primary references", async () => {
  const [hub, sitemap, guide] = await Promise.all([
    read("../src/pages/guides/index.astro"),
    read("../src/pages/sitemap.xml.ts"),
    read("../src/pages/guides/how-to-read-pet-food-labels.astro")
  ]);
  assert.ok(hub.includes("how-to-read-pet-food-labels"));
  assert.ok(sitemap.includes("how-to-read-pet-food-labels"));
  assert.match(guide, /fda\.gov\/animal-veterinary/);
  assert.match(guide, /aafco\.org/);
  assert.match(guide, /does not itself test, approve, or certify individual pet foods/i);
  assert.match(guide, /Rules and product standards differ by country/i);
});

test("homepage features crawlable links to new editorial guides and keeps one consistent brand mark", async () => {
  const [home, layout, styles] = await Promise.all([
    read("../src/pages/index.astro"),
    read("../src/layouts/BaseLayout.astro"),
    read("../src/styles/global.css")
  ]);
  assert.match(home, /New buying guides/);
  assert.match(home, /href="\/guides\/how-to-choose-cat-litter\//);
  assert.match(home, /href="\/guides\/how-to-read-pet-food-labels\//);
  assert.match(home, /href="\/guides\/how-to-choose-dog-car-safety\//);
  assert.equal((layout.match(/viewBox="0 0 32 32"/g) ?? []).length, 2);
  assert.match(styles, /\.home-guides-grid\{grid-template-columns:1fr\}/);
});

test("editorial evidence links remain crawlable while merchant links retain sponsored attributes", async () => {
  const [product, comparison] = await Promise.all([
    read("../src/pages/products/[slug].astro"),
    read("../src/pages/compare/[slug].astro")
  ]);
  assert.match(product, /rel="sponsored nofollow noopener noreferrer"/);
  assert.match(product, /source\.url\} rel="noopener noreferrer"/);
  assert.match(comparison, /criterion\.evidence\[product\.id\]\} rel="noopener noreferrer"/);
  assert.match(comparison, /source\.url\} rel="noopener noreferrer"/);
});

test("cross-category buying guides are linked from the hub, comparison framework, and sitemap", async () => {
  const [hub, compare, sitemap] = await Promise.all([
    read("../src/pages/guides/index.astro"),
    read("../src/pages/guides/how-to-compare-products.astro"),
    read("../src/pages/sitemap.xml.ts")
  ]);
  for (const slug of ["how-to-evaluate-product-reviews","how-to-compare-warranties-and-returns","how-to-check-product-recalls","how-to-compare-total-cost-of-ownership"]) {
    assert.ok(hub.includes(slug), slug + " missing from guide hub");
    assert.ok(compare.includes(slug), slug + " missing from comparison guide links");
    assert.ok(sitemap.includes(slug), slug + " missing from sitemap");
  }
});

test("review, warranty, recall, and total-cost guides cite appropriate primary authorities", async () => {
  const [reviews, warranties, recalls, costs] = await Promise.all([
    read("../src/pages/guides/how-to-evaluate-product-reviews.astro"),
    read("../src/pages/guides/how-to-compare-warranties-and-returns.astro"),
    read("../src/pages/guides/how-to-check-product-recalls.astro"),
    read("../src/pages/guides/how-to-compare-total-cost-of-ownership.astro")
  ]);
  assert.match(reviews, /ftc\.gov\/business-guidance/);
  assert.match(reviews, /material connections|incentives/i);
  assert.match(warranties, /consumer\.ftc\.gov\/articles\/warranties/);
  assert.match(warranties, /return policy separately/i);
  assert.match(recalls, /cpsc\.gov\/Recalls/);
  assert.match(recalls, /exact model/i);
  assert.match(costs, /energystar\.gov/);
  assert.match(costs, /local tariff/i);
});
test("buying guide hub currently has ten indexable editorial guides", async () => {
  const [hub, sitemap] = await Promise.all([
    read("../src/pages/guides/index.astro"),
    read("../src/pages/sitemap.xml.ts")
  ]);
  assert.equal((hub.match(/class="guide-card"/g) ?? []).length, 10);
  assert.equal((sitemap.match(/path:\s*["']\/guides\//g) ?? []).length, 11);
});

test("affiliate disclosure links to official endorsement guidance and remains market-aware", async () => {
  const disclosure = await read("../src/pages/affiliate-disclosure.astro");
  assert.match(disclosure, /ftc\.gov\/business-guidance\/resources\/ftcs-endorsement-guides/);
  assert.match(disclosure, /Requirements differ by country/i);
  assert.match(disclosure, /does not imply that any affiliate program or merchant partnership is currently active/i);
});

test("Cloudflare static headers harden the site and keep preview hosts out of search", async () => {
  const headers = await read("../public/_headers");
  assert.match(headers, /X-Frame-Options: DENY/);
  assert.match(headers, /Permissions-Policy: camera=\(\), microphone=\(\), geolocation=\(\)/);
  assert.match(headers, /https:\/\/:project\.pages\.dev\/\*/);
  assert.match(headers, /https:\/\/:version\.:project\.pages\.dev\/\*/);
  assert.match(headers, /X-Robots-Tag: noindex/);
  assert.doesNotMatch(headers, /Strict-Transport-Security/);
});

test("site-wide search is discoverable, useful, and excluded from the editorial sitemap", async () => {
  const [search, layout, home, categories, sitemap] = await Promise.all([
    read("../src/pages/search.astro"),
    read("../src/layouts/BaseLayout.astro"),
    read("../src/pages/index.astro"),
    read("../src/pages/categories/index.astro"),
    read("../src/pages/sitemap.xml.ts")
  ]);
  assert.match(search, /indexable=\{false\}/);
  assert.match(search, /name="q"/);
  assert.match(search, /site-search-data/);
  assert.match(search, /words\.every/);
  assert.match(layout, /href="\/search\//);
  assert.match(home, /action="\/search\//);
  assert.match(categories, /terms\.every/);
  assert.doesNotMatch(sitemap, /path:\s*["']\/search\//);
});

test("core product comparison guide includes authoritative evidence and specialist pathways", async () => {
  const guide = await read("../src/pages/guides/how-to-compare-products.astro");
  assert.match(guide, /cpsc\.gov\/Recalls/);
  assert.match(guide, /ftc\.gov\/business-guidance\/resources\/consumer-reviews-testimonials-rule-questions-answers/);
  assert.match(guide, /ftc\.gov\/business-guidance\/resources\/ftcs-endorsement-guides/);
  assert.match(guide, /how-to-check-product-recalls/);
  assert.match(guide, /how-to-evaluate-product-reviews/);
  assert.match(guide, /how-to-compare-total-cost-of-ownership/);
  assert.match(guide, /how-to-compare-warranties-and-returns/);
});

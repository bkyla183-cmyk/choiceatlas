# SEO, AEO, and content quality roadmap

## Search policy

ChoiceAtlas follows Google Search Essentials and the Search Central SEO Starter Guide. The objective is crawlable, helpful pages with accurate metadata and evidence—not keyword repetition, schema volume, or guaranteed rankings.

Official references:
- Google Search Essentials: https://developers.google.com/search/docs/essentials
- SEO Starter Guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Product structured data overview: https://developers.google.com/search/docs/appearance/structured-data/product
- Product snippets: https://developers.google.com/search/docs/appearance/structured-data/product-snippet
- Merchant listings: https://developers.google.com/search/docs/appearance/structured-data/merchant-listing

## Technical SEO baseline

- Render core page content as static HTML; do not make essential text or navigation depend on client-side JavaScript.
- Give every indexable route one unique, descriptive title, one useful meta description, one H1, one canonical URL, and crawlable internal links.
- Include only indexable, canonical, successful pages in the XML sitemap. Keep draft, thin, duplicate, utility, contact, and error pages out.
- Keep robots directives and sitemap inclusion consistent. A robots.txt file is not a substitute for a noindex directive.
- Use descriptive, stable, human-readable URLs. Avoid query-string variants as canonical content pages.
- Use accurate alt text for meaningful images; do not stuff keywords into alt text.
- Keep the English-first site marked as English. Do not publish hreflang alternates until real translated pages exist.
- Validate generated HTML, sitemap, robots, canonical URLs, internal links, accessibility, and 404 behavior in CI and again on the deployed host.

## Structured data: strict eligibility

- Keep the truthful WebSite entity in the shared layout.
- Add BreadcrumbList only when the same breadcrumb trail is visibly present and its URLs are canonical.
- Do not add Product, Review, AggregateRating, or Offer markup to empty or draft records.
- A product snippet is intended for a page focused on one product and must satisfy Google's required product properties. Never create ratings, review counts, or prices to satisfy markup.
- Merchant listing markup is for a page where the shopper can purchase from the site itself. An affiliate link to another retailer does not make ChoiceAtlas the seller.
- Test any future structured data with Google's Rich Results Test and inspect the rendered page before release.

## AEO and GEO: useful answers, not special markup promises

- Put a concise, direct answer near the beginning of each guide, followed by the reasoning, exceptions, and practical steps.
- Use descriptive question-led H2/H3 headings when they match genuine reader questions.
- Define technical terms and units; include comparison criteria, trade-offs, and decision checklists.
- Cite primary sources near the claims they support, state the source's jurisdiction, and distinguish official guidance from editorial interpretation.
- Show author/reviewer identity only when a real person has performed that role. Do not invent credentials, expert panels, or experience.
- Do not add FAQ schema solely to seek a rich result. Publish FAQs only when they answer real questions and are useful on the page.

## Editorial clusters and internal linking

Initial editorial focus:
1. Pet supplies hub: cat and dog topics, with safety and suitability as priorities.
2. Cat care: general supplies, litter selection, feeding, grooming, carriers, and home enrichment.
3. Dog care: general supplies, walking equipment, travel restraint, feeding, grooming, and training.
4. Cross-category decision skills: product comparison, review literacy, model/variant verification, total ownership cost, warranties, returns, recalls, and source quality.

Every new guide should link to its parent guide hub, the relevant category/topic, and at least one closely related guide where useful. Every indexable guide should be linked from a crawlable HTML page; no orphan pages.

## Publication and refresh rules

- Do not publish thin category landing pages as if they were product reviews; they remain noindex until they contain distinctive reader value.
- A guide needs a clear search intent, original explanation, useful decision criteria, primary or authoritative references, a last-reviewed date, and a human review.
- Product pages need exact model/variant, source provenance, image rights, strengths, limitations, and a defensible editorial verdict.
- Comparison pages need evidence for every displayed value and compatible methodology.
- Merchant offers need verified destination, market, currency, price timestamp, stock status, and approval. Keep markets disabled until all launch requirements are met.
- Review source links and claims periodically; update the page only when a meaningful check has been completed. A changed date alone is not an update.
- No paid keyword tools, paid APIs, or subscription services are required for this roadmap.

## Current editorial inventory

The guide hub currently contains ten original, source-linked guides: six pet-care or pet-safety guides and four cross-category decision guides. These routes are indexable in the generated site and included in the sitemap. They are not live or publicly published until a hosting provider and production domain are configured.

## Current limitations

The production domain, hosting provider, public contact channel, and final privacy configuration are not selected. The CI origin `https://choiceatlas.example` is a reserved test fixture only. Product, offer, and comparison data remain intentionally empty. These constraints prevent certification of live SEO, indexing, Core Web Vitals, affiliate eligibility, or commercial readiness.

# Hosting decision for ChoiceAtlas

## Recommended direction: Cloudflare Pages Free (pending account setup)

ChoiceAtlas is an Astro static site. Its initial production output is plain HTML, CSS, JavaScript, and static assets; it does not require a database, server runtime, paid API, or server-side functions. A static CDN host is therefore the simplest fit.

Cloudflare Pages Free is the current recommended candidate because its published limits include:
- 500 builds per month and one concurrent build.
- Up to 20,000 files per site on the Free plan.
- Up to 100 custom domains per project.
- Static asset requests are free and unlimited according to Cloudflare's Pages pricing documentation.

Official documentation:
- Cloudflare Pages overview: https://developers.cloudflare.com/pages/
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- Cloudflare Pages pricing for Functions and static assets: https://developers.cloudflare.com/pages/functions/pricing/

The current project is far below the published file and build limits. Avoid adding Pages Functions unless a real requirement appears; the current static architecture does not need them. The repository includes a Cloudflare-compatible `public/_headers` file for frame restrictions, browser feature restrictions, and noindex rules on Pages preview hostnames. Cloudflare's default `nosniff`, referrer, ETag, and static-cache behavior is retained; do not add custom cache rules without a measured need.

## Why not GitHub Pages for the affiliate website?

GitHub explicitly says GitHub Pages is not intended or allowed as free hosting for an online business or a site primarily directed at facilitating commercial transactions. Because ChoiceAtlas is intended to include affiliate commerce, do not use GitHub Pages as its production host.

Official policy:
- GitHub Pages limits: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- GitHub additional product terms: https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features

## What remains unconfigured

This is a researched recommendation, not a connected or deployed host. No Cloudflare account, Pages project, Git integration, API token, DNS change, or billing setting has been created or modified.

Before deployment:
1. The user chooses whether to use Cloudflare Pages.
2. Connect the repository to a Cloudflare Pages project using the Git integration, or use a reviewed deployment workflow.
3. Set the build command to `npm run build` and the output directory to `dist`.
4. Set `PUBLIC_SITE_URL` to the final canonical HTTPS domain only after that domain is purchased and configured.
5. Verify HTTPS, canonical redirects, robots.txt, sitemap.xml, 404 behaviour, headers, and the deployed commit.
6. Keep paid Workers features, add-ons, analytics, and external services disabled unless separately approved.

No domain or email purchase is included in this recommendation. The selected domain and professional email remain on hold until the user decides to buy them.

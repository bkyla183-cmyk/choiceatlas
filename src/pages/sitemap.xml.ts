import type { APIRoute } from "astro";
import { getPublishableProducts } from "../data/catalog";
import { getPublishableComparisons } from "../data/comparisons";

const escapeXml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const GET: APIRoute = ({ site }) => {
  if (!site) {
    return new Response("Set PUBLIC_SITE_URL to generate the production sitemap.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    });
  }

  const publishableComparisons = getPublishableComparisons();
  const pages: Array<{ path: string; lastmod?: string }> = [
    { path: "/" },
    { path: "/categories/" },
    { path: "/guides/" },
    { path: "/guides/how-to-compare-products/" },
    { path: "/guides/how-to-choose-cat-supplies/" },
    { path: "/guides/how-to-choose-dog-supplies/" },
    { path: "/guides/how-to-choose-cat-litter/" },
    { path: "/guides/how-to-choose-dog-car-safety/" },
    { path: "/guides/how-to-read-pet-food-labels/" },
    { path: "/guides/how-to-evaluate-product-reviews/" },
    { path: "/guides/how-to-compare-warranties-and-returns/" },
    { path: "/guides/how-to-check-product-recalls/" },
    { path: "/guides/how-to-compare-total-cost-of-ownership/" },
    { path: "/about/" },
    { path: "/editorial-standards/" },
    { path: "/affiliate-disclosure/" }
  ];

  for (const product of getPublishableProducts()) {
    pages.push({ path: `/products/${product.slug}/`, lastmod: product.lastVerifiedAt });
  }
  if (publishableComparisons.length > 0) pages.push({ path: "/comparisons/" });
  for (const comparison of publishableComparisons) {
    pages.push({ path: `/compare/${comparison.slug}/`, lastmod: comparison.updatedAt });
  }

  const entries = pages.map(({ path, lastmod }) =>
    `<url><loc>${escapeXml(new URL(path, site).toString())}</loc>${lastmod ? `<lastmod>${escapeXml(new Date(lastmod).toISOString())}</lastmod>` : ""}</url>`
  ).join("");

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" }
  });
};

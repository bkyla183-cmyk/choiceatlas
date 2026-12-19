import type { APIRoute } from "astro";
import { products, isPublishableProduct } from "../data/catalog";
import { getPublishableComparisons } from "../data/comparisons";

const escapeXml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const GET: APIRoute = ({ site }) => {
  if (!site) {
    return new Response("Set PUBLIC_SITE_URL to generate the production sitemap.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    });
  }

  const pages: Array<{ path: string; lastmod?: string }> = [
    { path: "/" },
    { path: "/categories/" },
    { path: "/comparisons/" },
    { path: "/guides/" },
    { path: "/guides/how-to-compare-products/", lastmod: "2026-12-19" },
    { path: "/about/" },
    { path: "/editorial-standards/" }
  ];

  for (const product of products.filter(isPublishableProduct)) {
    pages.push({ path: `/products/${product.slug}/`, lastmod: product.lastVerifiedAt });
  }
  for (const comparison of getPublishableComparisons()) {
    pages.push({ path: `/comparisons/${comparison.slug}/`, lastmod: comparison.updatedAt });
  }

  const entries = pages.map(({ path, lastmod }) =>
    `<url><loc>${escapeXml(new URL(path, site).toString())}</loc>${lastmod ? `<lastmod>${escapeXml(new Date(lastmod).toISOString())}</lastmod>` : ""}</url>`
  ).join("");

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" }
  });
};

import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("dist");
const htmlFiles = [];
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(absolute);
    else if (entry.isFile() && entry.name.endsWith(".html")) htmlFiles.push(absolute);
  }
}
function localTarget(raw, currentFile) {
  if (!raw || raw.startsWith("#") || /^(?:[a-z]+:|\/\/)/i.test(raw)) return null;
  const clean = decodeURIComponent(raw.split(/[?#]/, 1)[0]);
  if (!clean) return null;
  const resolved = clean.startsWith("/")
    ? path.join(root, clean.slice(1))
    : path.resolve(path.dirname(currentFile), clean);
  return resolved;
}
function resolveHtmlTarget(target) {
  return target.endsWith(path.sep) ? path.join(target, "index.html") : target;
}

await stat(root);
await walk(root);
if (htmlFiles.length === 0) throw new Error("No HTML pages found in dist/.");

const failures = [];
const configuredSiteUrl = process.env.PUBLIC_SITE_URL?.trim() || "https://choiceatlas.example";
let expectedOrigin;
try {
  const configuredUrl = new URL(configuredSiteUrl);
  if (configuredUrl.protocol !== "https:" || configuredUrl.pathname !== "/" ||
      configuredUrl.search || configuredUrl.hash || configuredUrl.username || configuredUrl.password) {
    throw new Error("PUBLIC_SITE_URL must be an HTTPS origin without a path, query, or credentials.");
  }
  expectedOrigin = configuredUrl.origin;
} catch (error) {
  throw new Error("Invalid PUBLIC_SITE_URL. Set it to the canonical HTTPS origin (for example, https://www.example.com).", { cause: error });
}
const sitemapLocations = new Set();
const seenTitles = new Set();
const seenCanonicals = new Set();
for (const name of ["sitemap.xml", "robots.txt"]) {
  try {
    const content = await readFile(path.join(root, name), "utf8");
    if (name === "sitemap.xml") {
      if (!/<urlset\b/i.test(content)) failures.push("sitemap.xml: missing urlset root");
      const locations = [...content.matchAll(/<loc>([^<]+)<\/loc>/gi)].map(([, value]) => value);
      for (const location of locations) sitemapLocations.add(location);
      if (locations.length === 0) failures.push("sitemap.xml: no URLs found");
      if (new Set(locations).size !== locations.length) failures.push("sitemap.xml: duplicate locations");
      for (const location of locations) {
        try {
          const url = new URL(location);
          if (url.origin !== expectedOrigin || url.protocol !== "https:") failures.push("sitemap.xml: unexpected URL origin " + location);
        } catch { failures.push("sitemap.xml: invalid URL " + location); }
      }
      if (/\/(?:privacy|contact|404)\//i.test(content)) failures.push("sitemap.xml: contains a private, contact, or error route");
    } else if (!content.includes("Sitemap: " + expectedOrigin + "/sitemap.xml")) {
      failures.push("robots.txt: missing production sitemap directive");
    }
  } catch {
    failures.push(name + ": missing production output");
  }
}

for (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  const relative = path.relative(root, file);
  if (!/<html\b[^>]*\blang=["'][^"']+["']/i.test(html)) failures.push(`${relative}: missing document language`);
  const titleMatch = html.match(/<title>\s*([^<]+)<\/title>/i);
  if (!titleMatch) failures.push(`${relative}: missing title`);
  else {
    const title = titleMatch[1].trim();
    if (seenTitles.has(title)) failures.push(`${relative}: duplicate title ${title}`);
    seenTitles.add(title);
  }
  const canonicalLinks = [...html.matchAll(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["'][^>]*>/gi)];
  if (relative !== "404.html" && canonicalLinks.length !== 1) failures.push(relative + ": expected exactly one canonical URL");
  for (const [, href] of canonicalLinks) {
    if (seenCanonicals.has(href)) failures.push(`${relative}: duplicate canonical URL ${href}`);
    seenCanonicals.add(href);
    try {
      const url = new URL(href);
      if (url.origin !== expectedOrigin || url.protocol !== "https:" || url.search || url.hash) failures.push(relative + ": invalid canonical URL " + href);
    } catch { failures.push(relative + ": invalid canonical URL " + href); }
  }
  if (!/<meta\s+name=["']description["']\s+content=["'][^"']+["']/i.test(html)) failures.push(`${relative}: missing meta description`);
  const robotsMeta = html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i);
  if (!robotsMeta) failures.push(`${relative}: missing robots meta directive`);
  else if (relative === "404.html" && !/\bnoindex\b/i.test(robotsMeta[1])) failures.push("404.html: must be noindex");
  else if (relative !== "404.html" && canonicalLinks.length === 1) {
    const canonicalUrl = canonicalLinks[0][1];
    const isNoindex = /\bnoindex\b/i.test(robotsMeta[1]);
    if (isNoindex && sitemapLocations.has(canonicalUrl)) failures.push(`${relative}: noindex page is included in sitemap`);
    if (!isNoindex && !sitemapLocations.has(canonicalUrl)) failures.push(`${relative}: indexable page is missing from sitemap`);
  }
  const h1Count = (html.match(/<h1(?:\s|>)/gi) || []).length;
  if (h1Count !== 1) failures.push(`${relative}: expected exactly one H1, found ${h1Count}`);
  const images = [...html.matchAll(/<img\b([^>]*)>/gi)];
  for (const [, attributes] of images) {
    if (!/\balt=["'][^"']*["']/i.test(attributes)) failures.push(`${relative}: image missing alt text`);
  }
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map(([, id]) => id);
  const seenIds = new Set();
  for (const id of ids) {
    if (seenIds.has(id)) failures.push(`${relative}: duplicate id ${id}`);
    seenIds.add(id);
  }

  const refs = [...html.matchAll(/\b(?:href|src|action|poster)=["']([^"']+)["']/gi)];
  for (const [, raw] of refs) {
    const target = localTarget(raw, file);
    if (!target) continue;
    const candidates = [target, resolveHtmlTarget(target)];
    if (raw.endsWith("/") && !candidates.includes(path.join(target, "index.html"))) candidates.push(path.join(target, "index.html"));
    let found = false;
    for (const candidate of candidates) {
      try { await stat(candidate); found = true; break; } catch {}
    }
    if (!found) failures.push(`${relative}: broken local reference ${raw}`);
  }
}

if (failures.length) {
  for (const failure of failures) console.error(`FAIL ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Verified ${htmlFiles.length} HTML pages: titles, descriptions, one H1, and local links/assets.`);
}

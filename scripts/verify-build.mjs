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
for (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  const relative = path.relative(root, file);
  if (!/<html\b[^>]*\blang=["'][^"']+["']/i.test(html)) failures.push(`${relative}: missing document language`);
  if (!/<title>\s*[^<]+<\/title>/i.test(html)) failures.push(`${relative}: missing title`);
  if (!/<meta\s+name=["']description["']\s+content=["'][^"']+["']/i.test(html)) failures.push(`${relative}: missing meta description`);
  const h1Count = (html.match(/<h1(?:\s|>)/gi) || []).length;
  if (h1Count !== 1) failures.push(`${relative}: expected exactly one H1, found ${h1Count}`);
  const images = [...html.matchAll(/<img\\b([^>]*)>/gi)];
  for (const [, attributes] of images) {
    if (!/\\balt=["'][^"']*["']/i.test(attributes)) failures.push(`${relative}: image missing alt text`);
  }
  const ids = [...html.matchAll(/\\bid=["']([^"']+)["']/gi)].map(([, id]) => id);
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

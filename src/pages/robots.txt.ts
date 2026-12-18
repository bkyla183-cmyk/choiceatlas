import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  const origin = site?.origin ?? import.meta.env.PUBLIC_SITE_URL;
  const lines = ["User-agent: *", "Allow: /"];
  // Do not advertise a sitemap until a real production origin is configured.
  if (origin) lines.push("", `Sitemap: ${origin.replace(/\/$/, "")}/sitemap.xml`);
  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" }
  });
};

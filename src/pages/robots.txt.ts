import type { APIRoute } from "astro";
export const GET: APIRoute = ({site}) => {
 const origin=site?.origin??import.meta.env.PUBLIC_SITE_URL;
 const body=origin?`User-agent: *\nAllow: /\n\nSitemap: ${origin.replace(/\/$/,"")}/sitemap-index.xml\n`:"User-agent: *\nAllow: /\n";
 return new Response(body,{headers:{"Content-Type":"text/plain; charset=utf-8"}});
};
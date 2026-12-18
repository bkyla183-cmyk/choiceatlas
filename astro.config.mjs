import { defineConfig } from "astro/config";

const site = process.env.PUBLIC_SITE_URL?.trim() || undefined;

export default defineConfig({
  site,
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" }
});

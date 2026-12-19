import { defineConfig } from "astro/config";
import { loadEnv } from "vite";

const fileEnv = loadEnv(process.env.NODE_ENV ?? "development", process.cwd(), "PUBLIC_");
const site = (fileEnv.PUBLIC_SITE_URL || process.env.PUBLIC_SITE_URL || "").trim() || undefined;

export default defineConfig({
  site,
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" }
});

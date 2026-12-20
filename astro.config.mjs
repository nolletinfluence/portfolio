import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://nollet.dev",
  outDir: "public",
  publicDir: "static",
  trailingSlash: "ignore",
  build: { format: "directory" },
  devToolbar: { enabled: false },
});

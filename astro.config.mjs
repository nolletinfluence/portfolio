import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://nollet.dev",
  trailingSlash: "ignore",
  build: { format: "directory" },
  devToolbar: { enabled: false },
});

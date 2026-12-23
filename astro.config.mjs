import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://nollet.dev",
  trailingSlash: "ignore",
  build: { format: "directory" },
  devToolbar: { enabled: false },
  vite: { build: { cssTarget: ["chrome111", "firefox114", "safari16.4", "ios16.4"] } },
});

import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  site: "https://nollet.dev",
  trailingSlash: "ignore",
  build: { format: "directory" },
  devToolbar: { enabled: false },
  fonts: [
    {
      name: "Golos Text",
      cssVariable: "--font-golos",
      provider: fontProviders.google(),
      weights: ["400 600"],
      styles: ["normal"],
      subsets: ["latin", "cyrillic"],
      fallbacks: ["Arial", "sans-serif"],
    },
    {
      name: "JetBrains Mono",
      cssVariable: "--font-jetbrains",
      provider: fontProviders.google(),
      weights: ["400 500"],
      styles: ["normal"],
      subsets: ["latin", "cyrillic"],
      fallbacks: ["monospace"],
    },
  ],
  vite: { build: { cssTarget: ["chrome111", "firefox114", "safari16.4", "ios16.4"] } },
});

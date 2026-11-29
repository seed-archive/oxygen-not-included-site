import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Needed for the `@/` imports the site's code uses (tsconfig `paths`), and for
// `@seed-archive/ui` 1.9.0, whose `crafting.js` imports `./crafting-book`
// without its extension: Node refuses that, Vite's own resolver takes it.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: { server: { deps: { inline: [/@seed-archive\/ui/] } } },
});

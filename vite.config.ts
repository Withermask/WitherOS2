import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const packageJson = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

export default defineConfig({
  plugins: [react()],
  define: { __WAOS_VERSION__: JSON.stringify(packageJson.version) },
  build: { outDir: "dist/static", emptyOutDir: true },
});

// vite.config.js: build settings for Vite (npm run dev / npm run build).
//
// Uses the React plugin, and lets code import from "@/…" to mean src/…

import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // "@/lib/checkHelpers" instead of "../../../../lib/checkHelpers" (used by lesson checks).
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});

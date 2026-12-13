import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base so the built site also works from a subfolder or file server.
export default defineConfig({
  base: "./",
  plugins: [react()],
  // MapLibre alone is ~1 MB minified; one chunk is fine for this viewer.
  build: { chunkSizeWarningLimit: 1600 },
  server: { port: 5173 },
  preview: { port: 4173 },
});

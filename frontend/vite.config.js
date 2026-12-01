import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [react()],
  server: {
    proxy: {
      "/auth": "http://localhost:3000",
      "/racas": "http://localhost:3000"
    }
  },
  build: {
    outDir: "../frontend-dist",
    emptyOutDir: true
  }
});

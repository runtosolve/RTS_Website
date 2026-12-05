import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";


export default defineConfig({
  plugins: [react()],
  base: "/",
  build: {
    target: ["es2018", "safari14"],
  },
  // the build-time prerender (scripts/prerender.mjs) bundles its dependencies, some of which are CommonJS
  ssr: {
    noExternal: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    open: false,
    watch: {
      usePolling: true,
      interval: 200,
    },
  },
});

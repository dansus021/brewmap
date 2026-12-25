import { defineConfig } from "vite";

const pages = process.env.GITHUB_PAGES === "true";

export default defineConfig({
  // GitHub Pages serves this project at /brewmap/. Local dev and the Grok app stay at /.
  base: pages ? "/brewmap/" : "/",
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
});

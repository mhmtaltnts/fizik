import { defineConfig } from "vite";
import path, { dirname } from "path";
import { fileURLToPath } from "url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: ["rehype-sanitize"],
  },
  server: {
    hmr: {
      overlay: false, // Hata overlay'ını kapat
    },
    port: 3000,
    open: true,
    host: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(dirname(fileURLToPath(import.meta.url)), "./src"),
    },
  },
  envPrefix: "VITE_",
  envDir: "./",
});

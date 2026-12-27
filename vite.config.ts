import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { classifyVendorChunk } from "./src/lib/viteChunks";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "simuide-routes",
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const rawUrl = req.url || "/";
          const [pathname, search = ""] = rawUrl.split("?");
          const q = search ? `?${search}` : "";
          if (pathname === "/" || pathname === "") {
            req.url = `/learn.html${q}`;
          } else if (pathname === "/sandbox" || pathname === "/sandbox/") {
            req.url = `/index.html${q}`;
          }
          next();
        });
      },
      configurePreviewServer(server) {
        server.middlewares.use((req, _res, next) => {
          const rawUrl = req.url || "/";
          const [pathname, search = ""] = rawUrl.split("?");
          const q = search ? `?${search}` : "";
          if (pathname === "/" || pathname === "") {
            req.url = `/learn.html${q}`;
          } else if (pathname === "/sandbox" || pathname === "/sandbox/") {
            req.url = `/index.html${q}`;
          }
          next();
        });
      },
    },
  ],
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  optimizeDeps: {
    // Pre-bundling would lose track of its .wasm file.
    exclude: ["@wasm-fmt/clang-format"],
    include: [
      "react",
      "react-dom",
      "zustand",
      "lucide-react",
      "firebase/app",
      "firebase/auth",
      "firebase/firestore",
    ],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: classifyVendorChunk,
      },
    },
  },
  server: {
    host: process.env.VITE_HOST || undefined,
    proxy: {
      // Forward /api requests to the Arduino backend server
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});

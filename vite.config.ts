import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cpSync, existsSync, readFileSync } from "fs";
import path from "path";
import { classifyVendorChunk } from "./src/lib/viteChunks";

/** The parts of the tutor that the Learn page loads as they are, outside the bundle. */
const TUTOR_FILES = /^\/agent\/(?:core|learn)\/[\w-]+\.m?js$/;

export default defineConfig({
  plugins: [
    react(),
    {
      name: "simuide-tutor-files",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const file = decodeURI((req.url ?? "").split("?")[0]);
          const onDisk = path.join(__dirname, file);
          if (!TUTOR_FILES.test(file) || !existsSync(onDisk)) { next(); return; }
          res.setHeader("Content-Type", "text/javascript; charset=utf-8");
          res.setHeader("Cache-Control", "no-cache");
          res.end(readFileSync(onDisk));
        });
      },
      writeBundle({ dir }) {
        for (const part of ["core", "learn"]) {
          cpSync(path.join(__dirname, "agent", part), path.join(dir!, "agent", part), {
            recursive: true, filter: (file) => !file.includes(".test."),
          });
        }
      },
    },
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

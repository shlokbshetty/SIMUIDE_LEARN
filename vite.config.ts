import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { classifyVendorChunk } from "./src/lib/viteChunks";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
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

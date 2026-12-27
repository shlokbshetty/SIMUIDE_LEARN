import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      // The server has its own node:test suite.
      include: ["src/**/*.test.ts", "agent/**/*.test.ts"],
      environment: "node",
    },
  })
);

import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
      env: { VITE_API_URL: "http://api.test" },
      restoreMocks: true,
      coverage: {
        provider: "v8",
        include: ["src/**"],
        exclude: ["src/test/**", "src/main.tsx", "src/vite-env.d.ts"],
      },
    },
  }),
);

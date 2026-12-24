import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        // Plain functions, so no browser is needed.
        // Lets tests use the "@/" shortcut from tsconfig.json.
        resolve: { tsconfigPaths: true },
        test: {
          name: "unit",
          include: ["src/**/*.test.ts"],
        },
      },
      {
        // Opens every story in a real browser and runs its accessibility checks.
        plugins: [storybookTest({ configDir: ".storybook" })],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            // Each story runs twice, once for each system theme.
            instances: [
              {
                browser: "chromium",
                name: "dark",
                provider: playwright({ contextOptions: { colorScheme: "dark" } }),
              },
              {
                browser: "chromium",
                name: "light",
                provider: playwright({ contextOptions: { colorScheme: "light" } }),
              },
            ],
          },
        },
      },
    ],
  },
});

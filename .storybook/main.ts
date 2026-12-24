import type { StorybookConfig } from "@storybook/nextjs-vite";

const config: StorybookConfig = {
  framework: "@storybook/nextjs-vite",
  stories: ["../src/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-vitest"],
  staticDirs: ["../public"],
  // The wording guide opens first. Then from the smallest pieces to whole screens.
  storySorts: [
    { order: ["Guidelines", "Foundations", "Components", "Blocks", "Templates", "Screens"] },
  ],
  core: {
    // Do not send usage data to Storybook.
    disableTelemetry: true,
  },
};

export default config;

import type { Decorator, Preview } from "@storybook/nextjs-vite";
import { figtree } from "@/fonts/figtree";
import "@/styles/globals.scss";

// Does what the real page does: puts the font class and data-theme on <html>.
// "System" sets no data-theme, so the visitor's system setting decides.
const withTheme: Decorator = (Story, { globals }) => {
  const html = document.documentElement;
  html.lang = "en-GB";
  html.classList.add(figtree.variable);

  if (globals.theme === "dark" || globals.theme === "light") {
    html.dataset.theme = globals.theme;
  } else {
    delete html.dataset.theme;
  }

  return Story();
};

const preview: Preview = {
  // Load our font before each story. Otherwise a test can measure the text while
  // the browser is still showing a stand-in font, which has different widths.
  beforeEach: async () => {
    await Promise.allSettled([...document.fonts].map((font) => font.load()));
  },
  decorators: [withTheme],
  initialGlobals: { theme: "system" },
  globalTypes: {
    theme: {
      description: "Light or dark theme",
      toolbar: {
        title: "Theme",
        icon: "contrast",
        dynamicTitle: true,
        items: [
          { value: "system", title: "System theme" },
          { value: "dark", title: "Dark theme" },
          { value: "light", title: "Light theme" },
        ],
      },
    },
  },
  parameters: {
    options: {
      // From the smallest pieces to whole screens.
      storySort: {
        order: ["Foundations", "Guidelines", "Components", "Blocks", "Templates", "Screens"],
      },
    },
    viewport: {
      options: {
        smallPhone: { name: "Small phone", styles: { width: "320px", height: "640px" } },
        phone: { name: "Phone", styles: { width: "390px", height: "844px" } },
        laptop: { name: "Laptop", styles: { width: "1280px", height: "820px" } },
      },
    },
    // Our own themes set the background, so hide Storybook's background picker.
    backgrounds: { disable: true },
    a11y: {
      // An accessibility problem fails the test, not just a warning.
      test: "error",
      options: {
        // WCAG 2.2 AA includes every A and AA rule from 2.0 and 2.1.
        runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"],
      },
    },
  },
};

export default preview;

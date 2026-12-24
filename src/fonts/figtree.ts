import localFont from "next/font/local";

// Served from our own site, so visitors' browsers never contact Google.
// Shared by the website and Storybook, so both show the same type.
export const figtree = localFont({
  src: "./figtree-variable.woff2",
  weight: "300 900",
  variable: "--font-figtree",
  display: "swap",
});

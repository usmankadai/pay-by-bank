import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "@/styles/globals.scss";

// Served from our own site, so visitors' browsers never contact Google.
const figtree = localFont({
  src: "../fonts/figtree-variable.woff2",
  weight: "300 900",
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pay by bank demo",
  description:
    "A demo checkout that shows what happens when a bank payment is slow, declined or unknown. No real money moves.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={figtree.variable}>
      <body>{children}</body>
    </html>
  );
}

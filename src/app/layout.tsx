import type { Metadata } from "next";
import type { ReactNode } from "react";
import { figtree } from "@/fonts/figtree";
import "@/styles/globals.scss";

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

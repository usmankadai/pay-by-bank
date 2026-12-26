import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Do not tell visitors which framework the site runs on.
  poweredByHeader: false,

  headers: async () => [
    {
      source: "/:path*",
      headers: [
        // Only our own pages may show another of our pages, as the shop's side does
        // with the customer's. This stops another site from showing the checkout inside its own page and
        // tricking the customer into pressing something. The other two block old
        // plugins, and stop anyone changing where our links lead.
        {
          key: "Content-Security-Policy",
          value: "frame-ancestors 'self'; object-src 'none'; base-uri 'none'",
        },
        // Browsers must believe the type we give for a file, and not guess.
        { key: "X-Content-Type-Options", value: "nosniff" },
      ],
    },
  ],
};

export default nextConfig;

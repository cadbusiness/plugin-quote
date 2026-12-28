import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Non-JS clients (WebFetch, social cards, WordPress previews) must see the
  // merchant title in <head>. Streaming metadata would leave the marketing default.
  htmlLimitedBots: /.*/,
  transpilePackages: ["@puckeditor/core"],
  // Default true: prerender workers load source maps and blow the isolated 2GB heap.
  enablePrerenderSourceMaps: false,
  experimental: {
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
    // Isolated 2GB workers accumulate if they render 25 pages × 8 concurrent.
    // One page per process keeps marketing SSG under the default heap.
    staticGenerationMaxConcurrency: 1,
    staticGenerationMinPagesPerWorker: 1,
  },
  async redirects() {
    return [
      // L'adresse de devis d'un marchand n'affiche pas la vitrine QuoteBuilder.
      {
        source: "/",
        has: [{ type: "host", value: "devis.quickly-int.com" }],
        destination: "https://quickly-int.com/",
        permanent: false,
      },
      {
        source: "/",
        has: [{ type: "host", value: "quotebuilder.co" }],
        destination: "https://www.quotebuilder.co/",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "quotebuilder.co" }],
        destination: "https://www.quotebuilder.co/:path*",
        permanent: true,
      },
      // Pages only: installed widgets, WordPress plugins, MCP OAuth clients and
      // crons still call the vercel.app host, and a redirect would break them.
      {
        source:
          "/:path((?!api/|_next/|widget\\.js|embed/|oauth/|\\.well-known/|quotebuilder-wp|wp-plugin/).*)",
        has: [{ type: "host", value: "quotebuilder-weld.vercel.app" }],
        destination: "https://www.quotebuilder.co/:path",
        permanent: true,
      },
      { source: "/wizard", destination: "/funnels", permanent: false },
      { source: "/pricing", destination: "/tarifs", permanent: true },
      { source: "/prix", destination: "/tarifs", permanent: true },
      { source: "/register", destination: "/signup", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/embed/:path*",
        headers: [
          { key: "X-Frame-Options", value: "ALLOWALL" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors *",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

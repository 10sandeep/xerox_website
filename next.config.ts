import type { NextConfig } from "next";

/** Pages that must never be indexed: transactional, per-user or auth. */
const PRIVATE_PATHS = ["/order", "/track", "/login", "/signup"];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  serverExternalPackages: ["mongoose", "firebase-admin"],

  async headers() {
    return [
      // Belt and braces with the noindex meta tag: also covers ?query variants.
      ...PRIVATE_PATHS.map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      })),
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },

  /** 301s for common spellings so links and typed URLs land on one canonical page. */
  async redirects() {
    return [
      { source: "/color-printing", destination: "/colour-printing", statusCode: 301 },
      { source: "/black-white-printing", destination: "/black-and-white-printing", statusCode: 301 },
      { source: "/bw-printing", destination: "/black-and-white-printing", statusCode: 301 },
      { source: "/print-pdf", destination: "/pdf-printing", statusCode: 301 },
      { source: "/document-printing", destination: "/online-document-printing", statusCode: 301 },
      { source: "/thesis-printing", destination: "/project-report-printing", statusCode: 301 },
      { source: "/photo-prints", destination: "/photo-printing", statusCode: 301 },
      { source: "/signin", destination: "/login", statusCode: 301 },
      { source: "/register", destination: "/signup", statusCode: 301 },
      { source: "/guides", destination: "/blog", statusCode: 301 },
    ];
  },
};

export default nextConfig;

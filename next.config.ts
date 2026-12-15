import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
// Static export (GitHub Pages mockup) hanya aktif jika STATIC_EXPORT=1.
// Build default berjalan sebagai server agar Route Handler (API) berfungsi.
const isStaticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isStaticExport
    ? { output: "export" as const }
    : {
        experimental: {
          serverActions: {
            bodySizeLimit: "11mb",
          },
        },
      }),
  images: {
    unoptimized: true,
  },
  trailingSlash: isStaticExport,
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  // Paksa Next.js mengompilasi react-icons saat static export
  transpilePackages: ["react-icons"],
};

export default nextConfig;

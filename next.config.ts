import type { NextConfig } from "next";
import { config } from "./lib/config";
const nextConfig: NextConfig = {
  trailingSlash: true,
  devIndicators: false,
  images: { qualities: [75, 85] },
  poweredByHeader: false,
  experimental: { optimizePackageImports: ["iconsax-reactjs"] },
  async headers() {
    return config.indexable
      ? []
      : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};
export default nextConfig;

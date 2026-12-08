import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: process.cwd(),
  assetPrefix: "/tools",
  trailingSlash: true,
};

export default nextConfig;

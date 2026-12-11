import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: process.cwd(),
  assetPrefix: "/tools",
  trailingSlash: true,
  webpack(config) {
    config.resolve.alias["@aws-sdk/client-s3"] = false;
    return config;
  },
};

export default nextConfig;

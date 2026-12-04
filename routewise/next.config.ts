import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["127.0.0.1", "localhost", "**.space-z.ai", "**.z.ai"],
};

export default nextConfig;

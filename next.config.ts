import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.68.111", "192.168.0.19", "192.168.0.23", "192.168.0.25", "localhost", "127.0.0.1"],
  serverExternalPackages: ["prisma", "@prisma/client"],
};

export default nextConfig;

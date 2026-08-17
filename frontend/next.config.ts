import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["*.loca.lt", "*.ngrok-free.app", "localhost:3000"],
};

export default nextConfig;
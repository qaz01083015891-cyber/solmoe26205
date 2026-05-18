import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // experimental 안에 넣으면 안 되고, 여기에 바로 적어야 합니다!
  allowedDevOrigins: ['192.168.219.101', 'localhost:3000']
};

export default nextConfig;
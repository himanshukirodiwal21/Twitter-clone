import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  env:{
    Backend_URL:process.env.BACKEND_URL
  }
};

export default nextConfig;

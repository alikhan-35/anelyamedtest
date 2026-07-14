import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: isGitHubPages ? "export" : undefined,
  basePath: isGitHubPages ? "/anelyamedtest" : undefined,
  assetPrefix: isGitHubPages ? "/anelyamedtest/" : undefined,
  trailingSlash: isGitHubPages,
  images: {
    unoptimized: true
  }
};

export default nextConfig;

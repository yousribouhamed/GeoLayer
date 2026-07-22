/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Astryx core ships modern ESM; let Next transpile it for the app + RSC boundaries.
  transpilePackages: ["@astryxdesign/core"],
  // Pin the workspace root — a stray lockfile in a parent dir otherwise confuses
  // Next's monorepo inference.
  outputFileTracingRoot: import.meta.dirname,
  // Hide the dev overlay button; it overlaps the editor's top-bar title.
  devIndicators: false,
};

export default nextConfig;

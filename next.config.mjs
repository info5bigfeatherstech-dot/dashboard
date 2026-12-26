/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    const defaultTarget =
      process.env.NODE_ENV === "development"
        ? "http://localhost:8081/api/:path*"
        : "https://api.offerwalebaba.com/api/:path*";
    return [
      {
        source: "/api/:path*",
        destination: process.env.BACKEND_PROXY_TARGET || defaultTarget,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

// ... existing code ...
/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      // Proxy frontend /api/* calls to the backend on localhost:4000
      { source: "/api/:path*", destination: "http://localhost:8800/api/:path*" },
    ];
  },
};

export default nextConfig;
// ... existing code ...
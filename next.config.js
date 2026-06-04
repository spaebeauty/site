/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Gera build "standalone" (server.js + deps mínimas) — ideal para Docker.
  output: "standalone",
};

module.exports = nextConfig;

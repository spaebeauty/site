/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Gera build "standalone" (server.js + deps mínimas) — ideal para Docker.
  output: "standalone",

  images: {
    // AVIF primeiro (menor), WebP como alternativa para navegadores antigos.
    formats: ["image/avif", "image/webp"],
    // As fotos nunca são exibidas em slot maior que ~1400px neste layout.
    imageSizes: [64, 96, 128, 256, 384],
    deviceSizes: [360, 480, 640, 828, 1080, 1200, 1400, 1920],
    // Mantém a variante otimizada em cache por 30 dias antes de refazer.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },

  async headers() {
    return [
      {
        // As URLs de /_next/image carregam hash do tamanho e da qualidade,
        // então podem ser cacheadas agressivamente pelo navegador.
        source: "/_next/image",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;

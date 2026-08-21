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
    /* Controla o Cache-Control das variantes. O otimizador escreve esse
       header sozinho (public, max-age=<ttl>, must-revalidate) e ignora um
       headers() customizado para /_next/image — testado: o custom não
       sobrescreve. Então é aqui que se ajusta o cache, não lá. */
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
};

module.exports = nextConfig;

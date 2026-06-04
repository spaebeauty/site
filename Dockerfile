# syntax=docker/dockerfile:1

# ============================================================
# Spa & Beauty — imagem de produção (Next.js standalone)
# ============================================================

# ---- 1. Dependências ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- 2. Build ----
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---- 3. Runtime ----
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Usuário não-root
RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# Saída standalone do Next: server.js + node_modules mínimos
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
# Assets públicos (logo, etc.) e o conteúdo inicial editável
COPY --from=builder /app/public ./public
COPY --from=builder /app/data ./data

# Diretórios graváveis pelo painel admin (conteúdo + uploads).
# O chown garante que o usuário de runtime consiga escrever, inclusive
# quando os volumes nomeados forem inicializados a partir da imagem.
RUN chown -R nextjs:nodejs /app/data /app/public

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]

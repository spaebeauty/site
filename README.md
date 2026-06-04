# Spa & Beauty — Landing Page + Painel Admin

Landing page de estética em Next.js (App Router) focada em SEO local (Piraquara),
com painel administrativo protegido por senha para editar textos, imagens,
procedimentos e depoimentos.

## Rodar localmente

```bash
npm install
npm run dev      # desenvolvimento → http://localhost:3000
# ou
npm run build && npm run start   # produção
```

## Acessar o painel

1. Abra **http://localhost:3000/admin**
2. Senha definida em `.env.local` (variável `ADMIN_PASSWORD`).
   Senha inicial: `spaebeauty2026` — **troque antes de publicar!**

No painel a profissional pode:
- **Procedimentos** — adicionar, editar e excluir (com imagem e categoria).
- **Conteúdo & Imagens** — editar nome da marca, topo (hero), "Quem somos",
  contato/endereço/WhatsApp e trocar todas as imagens.
- **Depoimentos** — adicionar e remover avaliações de clientes.

As alterações são salvas em `data/content.json` e aparecem no site na hora.
Imagens enviadas ficam em `public/uploads/`.

## Variáveis de ambiente (`.env.local`)

| Variável | Descrição |
|---|---|
| `ADMIN_PASSWORD` | Senha do painel administrativo |
| `SESSION_SECRET` | String aleatória longa para assinar o cookie de sessão |

## Estrutura

```
src/
  app/
    page.tsx              # landing page (dinâmica)
    landing.css           # estilos da landing
    globals.css           # design system (cores, fontes)
    layout.tsx            # fontes + metadata/SEO
    admin/                # painel (login + dashboard)
    api/                  # auth, content, procedures, testimonials, upload
  components/             # Header, Hero parts, Faq, WhatsappFloat, admin/
  lib/                    # content.ts (dados), auth.ts, guard.ts, faq.ts
data/content.json         # conteúdo editável (gerado no 1º acesso)
public/uploads/           # imagens enviadas pelo painel
```

## SEO incluído
- `<title>` / meta description otimizados para "clínica de estética em Piraquara".
- JSON-LD `HealthAndBeautyBusiness` (NAP, horário, área atendida, serviços).
- JSON-LD `FAQPage` (elegível a rich result / AI Overview).
- Headings semânticos (1 H1, H2 por seção), `lang="pt-BR"`, mobile-first.

## ⚠️ Nota de deploy
A persistência usa **arquivo JSON + filesystem**, ideal para hospedagem
**Node persistente** (Docker/Swarm, VPS, Railway, Render).
Em **Vercel/serverless** o disco é efêmero: o build funciona, mas o painel
**não consegue salvar** edições/imagens (erro `EROFS`). Use Vercel só como
demonstração. Para produção, use o Docker abaixo.

## Deploy com Docker Swarm + Traefik

Arquivos: `Dockerfile`, `.dockerignore`, `docker-stack.yml`.

A imagem usa `output: standalone`. O conteúdo editável (`data/content.json`)
e as imagens (`public/uploads`) ficam em **volumes nomeados**, então persistem
entre deploys e reinícios. O serviço é fixado em um nó (`placement.constraints`)
para os volumes locais ficarem sempre no mesmo lugar.

```bash
# 1. No nó manager, construa a imagem:
docker build -t spaebeauty:latest .

# 2. Exporte as variáveis e faça o deploy da stack:
export ADMIN_PASSWORD='senha-forte-aqui'
export SESSION_SECRET='string-bem-longa-e-aleatoria'
export SITE_URL='https://spaebeautypiraquara.com.br'
docker stack deploy -c docker-stack.yml spaebeauty
```

Antes do primeiro deploy, ajuste no `docker-stack.yml`:
- o **domínio** na label `traefik.http.routers.spaebeauty.rule`;
- a rede externa (`network_swarm_public`) e o resolver (`letsencryptresolver`)
  já batem com o Traefik atual.

> Ambiente multi-nó? Envie a imagem para um registry e troque `image:` na stack.

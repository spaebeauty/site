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
**Node persistente** (VPS, Docker, Railway, Render).
Em **Vercel/serverless** o disco é efêmero: as edições do painel não persistem
entre deploys/instâncias. Para esse caso, trocar `src/lib/content.ts` e a rota
de upload por um banco + storage (ex.: Supabase) — a interface das funções
`getContent` / `saveContent` já isola essa troca.

import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";

// Gerado em runtime para usar o SITE_URL do ambiente (não fica "assado" no build).
export const dynamic = "force-dynamic";

/* Sitemap dinâmico: home + uma URL por procedimento.
   Defina SITE_URL no ambiente para usar o domínio real. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.SITE_URL || "https://localhost:3000").replace(/\/$/, "");
  const c = await getContent();
  const now = new Date();

  const procs = c.procedures.map((p) => ({
    url: `${base}/procedimentos/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: p.featured ? 0.9 : 0.8,
  }));

  return [
    {
      url: `${base}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...procs,
  ];
}

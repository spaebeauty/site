import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { ProcedureDetail } from "@/components/ProcedureDetail";
import { WhatsappFloat } from "@/components/WhatsappFloat";
import "../../landing.css";
import "./procedimento.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

function waHref(whatsapp: string, message: string) {
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await getContent();
  const p = c.procedures.find((x) => x.slug === slug);
  if (!p) return { title: "Procedimento não encontrado" };
  const title = `${p.name} em Piraquara`;
  const description = (p.details || p.description).slice(0, 155);
  return {
    title,
    description,
    alternates: { canonical: `/procedimentos/${p.slug}` },
    openGraph: {
      title: `${title} | ${c.brand.name}`,
      description,
      type: "article",
      locale: "pt_BR",
      images: p.image ? [{ url: p.image }] : undefined,
    },
  };
}

export default async function ProcedurePage({ params }: Props) {
  const { slug } = await params;
  const c = await getContent();
  const p = c.procedures.find((x) => x.slug === slug);
  if (!p) notFound();

  const wa = waHref(
    c.contact.whatsapp,
    `Olá! Tenho interesse em ${p.name}. Gostaria de agendar uma avaliação.`
  );

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: p.name,
    description: p.details || p.description,
    areaServed: ["Piraquara", "Pinhais", "Curitiba", "São José dos Pinhais"],
    provider: {
      "@type": "HealthAndBeautyBusiness",
      name: c.brand.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Rua Francisca Úrsula Simião, 329",
        addressLocality: "Piraquara",
        addressRegion: "PR",
        addressCountry: "BR",
      },
      telephone: `+55${c.contact.phone}`,
    },
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: "/" },
      {
        "@type": "ListItem",
        position: 2,
        name: p.name,
        item: `/procedimentos/${p.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <main className="proc-page">
        <div className="container">
          <nav className="proc-breadcrumb" aria-label="Trilha">
            <Link href="/">{c.brand.name}</Link>
            <span>›</span>
            <span>{p.name}</span>
          </nav>

          <ProcedureDetail procedure={p} whatsappHref={wa} />

          <div className="proc-back">
            <Link href="/#servicos" className="btn btn-ghost">
              ← Ver todos os procedimentos
            </Link>
          </div>
        </div>
      </main>

      <WhatsappFloat
        whatsapp={c.contact.whatsapp}
        message={c.contact.whatsappMessage}
      />
    </>
  );
}

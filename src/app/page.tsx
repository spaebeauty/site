import Link from "next/link";
import { getContent } from "@/lib/content";
import { Header } from "@/components/Header";
import { Reveal } from "@/components/Reveal";
import { Media } from "@/components/Media";
import { WhatsappFloat } from "@/components/WhatsappFloat";
import { Faq } from "@/components/Faq";
import { ServiceCategories, type ServiceCategory } from "@/components/ServiceCategories";
import { InstagramIcon } from "@/components/InstagramIcon";
import { faqItems } from "@/lib/faq";
import "./landing.css";

// Renderiza a cada requisição para refletir as edições feitas no painel.
export const dynamic = "force-dynamic";

export default async function Home() {
  const c = await getContent();
  const wa = `https://wa.me/${c.contact.whatsapp}?text=${encodeURIComponent(
    c.contact.whatsappMessage
  )}`;

  const facial = c.procedures.filter((p) => p.category === "Facial");
  const corporal = c.procedures.filter((p) => p.category === "Corporal");
  const bemEstar = c.procedures.filter((p) => p.category === "Bem-estar");
  const posOp = c.procedures.find((p) => p.category === "Pós-Operatório");

  /* Capa de cada categoria: usa a foto do procedimento de referência.
     Para trocar, basta apontar outro slug aqui (ou, no futuro, ler de
     um campo próprio editável no painel). */
  const cover = (slug: string, fallback?: string) =>
    c.procedures.find((p) => p.slug === slug)?.image ?? fallback;

  const categories: ServiceCategory[] = [
    {
      key: "facial",
      title: "Estética Facial",
      tagline:
        "Limpeza, peeling e renovação para uma pele lisa, uniforme e iluminada.",
      image: cover("limpeza-de-pele-piraquara", facial[0]?.image),
      items: facial,
    },
    {
      key: "corporal",
      title: "Estética Corporal & Modelagem",
      tagline:
        "Modelagem, tonificação e redução de medidas com resultado visível.",
      image: cover("massagem-modeladora-piraquara", corporal[0]?.image),
      items: corporal,
    },
    {
      key: "bem-estar",
      title: "Bem-Estar",
      tagline:
        "Relaxamento profundo e equilíbrio para o corpo e para a mente.",
      image: cover("cone-hindu-piraquara", bemEstar[0]?.image),
      items: bemEstar,
    },
  ].filter((cat) => cat.items.length > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HealthAndBeautyBusiness",
    name: c.brand.name,
    description:
      "Clínica de estética facial e corporal em Piraquara — Vila Juliana.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rua Francisca Úrsula Simião, 329",
      addressLocality: "Piraquara",
      addressRegion: "PR",
      addressCountry: "BR",
    },
    telephone: `+55${c.contact.phone}`,
    openingHours: "Mo-Sa",
    priceRange: "$$",
    areaServed: ["Piraquara", "Pinhais", "Curitiba", "São José dos Pinhais"],
    makesOffer: c.procedures.map((p) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: p.name, description: p.description },
    })),
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />

      <span id="top" />
      <Header
        brand={c.brand.name}
        whatsapp={c.contact.whatsapp}
        message={c.contact.whatsappMessage}
        instagram={c.contact.instagram}
      />

      {/* ---------- HERO ---------- */}
      <section className="hero">
        <div className="hero-media arc-bottom">
          <Media
            src={c.hero.image}
            alt="Ambiente da clínica de estética"
            sizes="100vw"
            priority
          />
          <div className="hero-overlay" />
        </div>
        <div className="hero-content">
          <Reveal>
            <p className="eyebrow hero-eyebrow">
              {c.brand.tagline} · Piraquara
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h1>{c.hero.title}</h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="hero-sub">{c.hero.subtitle}</p>
          </Reveal>
          <Reveal delay={0.24}>
            <div className="hero-actions">
              <a className="btn btn-light" href={wa} target="_blank" rel="noopener noreferrer">
                Agendar avaliação
                <Arrow />
              </a>
              <a className="btn btn-ghost hero-ghost" href="#servicos">
                Ver serviços
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.3}>
            <p className="hero-meta">
              Vila Juliana &nbsp;·&nbsp; Seg a Sáb com hora marcada &nbsp;·&nbsp;{" "}
              {formatPhone(c.contact.phone)}
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------- BARRA DE CONFIANÇA ---------- */}
      <section className="trust">
        <div className="container trust-grid">
          {[
            ["Atendimento exclusivo", "Uma cliente por vez, com hora marcada"],
            ["Protocolos seguros", "Técnicas personalizadas para você"],
            ["Pertinho de você", "Vila Juliana, fácil acesso em Piraquara"],
            ["Seg a Sábado", "Horários flexíveis para a sua rotina"],
          ].map(([t, s], i) => (
            <Reveal key={t} delay={i * 0.06} className="trust-item">
              <h4>{t}</h4>
              <p>{s}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- SOBRE ---------- */}
      <section id="sobre" className="section-pad about">
        <div className="container about-grid">
          <Reveal className="about-text">
            <p className="eyebrow">Quem somos</p>
            <h2>{c.about.title}</h2>
            <p>{c.about.text}</p>
            <a className="btn btn-primary" href={wa} target="_blank" rel="noopener noreferrer">
              Falar com a gente <Arrow />
            </a>
          </Reveal>
          <Reveal delay={0.12} className="about-media">
            <Media
              src={c.about.image}
              alt="Espaço da clínica"
              label="Nosso espaço"
              className="about-img"
              sizes="(max-width: 900px) 100vw, 50vw"
            />
          </Reveal>
        </div>
      </section>

      {/* ---------- NOSSOS SERVIÇOS (lista única por categoria) ---------- */}
      <section id="servicos" className="section-pad procedures">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">Nossos serviços</p>
            <h2>Beleza e bem-estar sob medida</h2>
            <p>
              Tratamentos faciais e corporais com técnica, carinho e resultados
              que valorizam a sua autoestima. Escolha uma categoria para ver os
              tratamentos.
            </p>
          </div>

          <ServiceCategories categories={categories} />
        </div>
      </section>

      {/* ---------- PÓS-OPERATÓRIO (destaque) ---------- */}
      {posOp && (
        <section id="pos-operatorio" className="section-pad posop">
          <div className="container posop-inner">
            <Reveal className="posop-text">
              <p className="eyebrow" style={{ color: "#fff" }}>
                Recuperação cuidadosa
              </p>
              <h2>{posOp.name}</h2>
              <p>{posOp.description}</p>
              <ul className="posop-list">
                <li>💧 Reduz o inchaço e o líquido retido</li>
                <li>🩹 Previne fibroses na cicatrização</li>
                <li>🌿 Alivia dores e desconfortos</li>
                <li>⚡ Acelera a recuperação e potencializa o resultado</li>
              </ul>
              <div className="hero-actions">
                <a className="btn btn-light" href={wa} target="_blank" rel="noopener noreferrer">
                  Agendar minha drenagem <Arrow />
                </a>
                <Link className="btn btn-ghost hero-ghost" href={`/procedimentos/${posOp.slug}`} scroll={false}>
                  Ver detalhes
                </Link>
              </div>
              <p className="posop-note">
                Inicie após liberação médica (geralmente entre o 5º e o 8º dia).
              </p>
            </Reveal>
            <Reveal delay={0.12} className="posop-media">
              <Media
                src={posOp.image}
                alt={posOp.name}
                label="Pós-operatório"
                className="posop-img"
                sizes="(max-width: 900px) 100vw, 50vw"
              />
            </Reveal>
          </div>
        </section>
      )}

      {/* ---------- DEPOIMENTOS ---------- */}
      <section id="depoimentos" className="section-pad testimonials">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">Depoimentos</p>
            <h2>O que dizem nossas clientes</h2>
          </div>
          <div className="testi-grid">
            {c.testimonials.map((t, i) => (
              <Reveal key={t.id} delay={i * 0.06} className="testi-card">
                <div className="testi-stars">★★★★★</div>
                <p className="testi-text">“{t.text}”</p>
                <div className="testi-meta">
                  <strong>{t.name}</strong>
                  {t.procedure && <span>{t.procedure}</span>}
                </div>
              </Reveal>
            ))}
          </div>

          {c.contact.googleReviewsUrl && (
            <Reveal className="testi-google">
              <a
                className="btn btn-light google-btn"
                href={c.contact.googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <GoogleIcon />
                Ver avaliações no Google
              </a>
            </Reveal>
          )}
        </div>
      </section>

      {/* ---------- LOCALIZAÇÃO ---------- */}
      <section id="localizacao" className="section-pad location">
        <div className="container location-grid">
          <Reveal className="location-info">
            <p className="eyebrow">Onde estamos</p>
            <h2>Estética em Piraquara, Vila Juliana</h2>
            <ul className="location-list">
              <li>
                <span>Endereço</span>
                {c.contact.address}
              </li>
              <li>
                <span>Horário</span>
                {c.contact.hours}
              </li>
              <li>
                <span>WhatsApp</span>
                {formatPhone(c.contact.phone)}
              </li>
            </ul>
            <div className="hero-actions">
              <a className="btn btn-primary" href={wa} target="_blank" rel="noopener noreferrer">
                Agendar pelo WhatsApp <Arrow />
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.12} className="location-map">
            <iframe
              src={c.contact.mapsEmbed}
              title="Mapa da localização"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </Reveal>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="section-pad faq-section">
        <div className="container faq-wrap">
          <div className="section-head">
            <p className="eyebrow">Dúvidas frequentes</p>
            <h2>Perguntas e respostas</h2>
          </div>
          <Faq />
        </div>
      </section>

      {/* ---------- CTA FINAL ---------- */}
      <section className="cta-final">
        <div className="container">
          <Reveal>
            <h2>Pronta para cuidar de você?</h2>
            <p>
              Agende sua avaliação e descubra o tratamento ideal para a sua
              beleza e bem-estar.
            </p>
            <a className="btn btn-light" href={wa} target="_blank" rel="noopener noreferrer">
              Agendar agora pelo WhatsApp <Arrow />
            </a>
          </Reveal>
        </div>
      </section>

      {/* ---------- RODAPÉ ---------- */}
      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <div className="brand footer-brand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-spa.png" alt={c.brand.name} className="brand-logo footer-logo" />
            </div>
            <p className="footer-tag">
              {c.brand.tagline} — Estética facial e corporal em Piraquara.
            </p>
            {c.contact.instagram && (
              <a
                className="footer-social"
                href={c.contact.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${c.brand.name} no Instagram`}
              >
                <InstagramIcon size={17} />
                <span>Siga no Instagram</span>
              </a>
            )}
          </div>
          <div className="footer-col">
            <h5>Contato</h5>
            <p>{c.contact.address}</p>
            <p>{formatPhone(c.contact.phone)}</p>
            <p>{c.contact.hours}</p>
          </div>
          <div className="footer-col">
            <h5>Navegação</h5>
            <a href="#servicos">Serviços</a>
            <a href="#pos-operatorio">Pós-Operatório</a>
            <a href="#depoimentos">Depoimentos</a>
            <a href="#localizacao">Localização</a>
            {c.contact.instagram && (
              <a href={c.contact.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            )}
          </div>
        </div>
        <div className="container footer-bottom">
          <span>
            © {new Date().getFullYear()} {c.brand.name}. Todos os direitos
            reservados.
          </span>
          <a href="/admin" className="footer-admin">
            Área administrativa
          </a>
        </div>
      </footer>

      <WhatsappFloat
        whatsapp={c.contact.whatsapp}
        message={c.contact.whatsappMessage}
      />
    </>
  );
}

/* ---------- Subcomponentes ---------- */

function Arrow({ small }: { small?: boolean }) {
  const s = small ? 14 : 18;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 17L17 7M17 7H9M17 7V15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function formatPhone(p: string) {
  const d = p.replace(/\D/g, "");
  if (d.length === 11)
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  return p;
}

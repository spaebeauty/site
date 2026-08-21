import { Media } from "@/components/Media";
import type { Procedure } from "@/lib/content";

/* Conteúdo de um procedimento — apresentação pura, reutilizada
   tanto na página real (/procedimentos/[slug]) quanto no modal. */
export function ProcedureDetail({
  procedure,
  whatsappHref,
}: {
  procedure: Procedure;
  whatsappHref: string;
}) {
  return (
    <article className="pd">
      <div className="pd-media">
        <Media
          src={procedure.image}
          alt={procedure.name}
          label={procedure.category}
          className="pd-img"
          sizes="(max-width: 760px) 100vw, 45vw"
        />
      </div>
      <div className="pd-body">
        <span className="pd-cat eyebrow">{procedure.category} · Piraquara</span>
        <h1 className="pd-title">{procedure.name}</h1>
        <p className="pd-desc">{procedure.details || procedure.description}</p>

        {procedure.benefits.length > 0 && (
          <>
            <h2 className="pd-sub">Benefícios</h2>
            <ul className="pd-benefits">
              {procedure.benefits.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </>
        )}

        <a
          className="btn btn-primary pd-cta"
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          Agendar {procedure.name}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M7 17L17 7M17 7H9M17 7V15"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
        <p className="pd-note">
          Atendimento individual, com hora marcada — Seg a Sáb.
        </p>
      </div>
    </article>
  );
}

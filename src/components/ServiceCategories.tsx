"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Media } from "@/components/Media";

export type CategoryItem = {
  id: string;
  slug: string;
  name: string;
  description: string;
  image?: string;
};

export type ServiceCategory = {
  key: string;
  title: string;
  tagline: string;
  image?: string;
  items: CategoryItem[];
};

/* Três cards de categoria; ao clicar, o card dá lugar aos tratamentos
   daquela categoria. Todos os tratamentos ficam no HTML servido (apenas
   escondidos por CSS) para que o Google continue lendo cada serviço. */
export function ServiceCategories({ categories }: { categories: ServiceCategory[] }) {
  const [active, setActive] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  function open(key: string) {
    setActive(key);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function close() {
    setActive(null);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="cat-wrap">
      <div ref={topRef} className="cat-anchor" aria-hidden="true" />

      <div className="cat-grid" hidden={active !== null}>
        {categories.map((cat) => (
          <button
            key={cat.key}
            type="button"
            className="cat-card"
            onClick={() => open(cat.key)}
            aria-expanded={active === cat.key}
          >
            <div className="cat-thumb">
              <Media
                src={cat.image}
                alt={cat.title}
                label={cat.title}
                className="cat-img"
                sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 33vw"
              />
              <span className="cat-count">
                {cat.items.length} {cat.items.length === 1 ? "tratamento" : "tratamentos"}
              </span>
            </div>
            <div className="cat-body">
              <h3>{cat.title}</h3>
              <p>{cat.tagline}</p>
              <span className="cat-cta">
                Ver tratamentos <Arrow />
              </span>
            </div>
          </button>
        ))}
      </div>

      {categories.map((cat) => (
        <div key={cat.key} className="cat-panel" hidden={active !== cat.key}>
          <div className="cat-panel-head">
            <button type="button" className="cat-back" onClick={close}>
              <Arrow back /> Todas as categorias
            </button>
            <h3 className="proc-group-title">{cat.title}</h3>
          </div>

          <div className="proc-grid">
            {cat.items.map((p) => (
              <article key={p.id} className="proc-card">
                <Link className="proc-card-link" href={`/procedimentos/${p.slug}`} scroll={false}>
                  <div className="proc-thumb">
                    <Media
                      src={p.image}
                      alt={p.name}
                      className="proc-img"
                      sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 33vw"
                    />
                  </div>
                  <div className="proc-body">
                    <h4>{p.name}</h4>
                    <p>{p.description}</p>
                    <span className="proc-link">
                      Ver detalhes <Arrow small />
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Arrow({ small, back }: { small?: boolean; back?: boolean }) {
  const s = small ? 14 : 16;
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={back ? { transform: "rotate(180deg)" } : undefined}
    >
      <path
        d={back ? "M5 12h14M13 6l6 6-6 6" : "M7 17L17 7M17 7H9M17 7V15"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

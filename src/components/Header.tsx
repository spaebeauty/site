"use client";

import { useEffect, useState } from "react";
import { InstagramIcon } from "@/components/InstagramIcon";

const links = [
  { href: "#sobre", label: "Quem somos" },
  { href: "#servicos", label: "Serviços" },
  { href: "#pos-operatorio", label: "Pós-Operatório" },
  { href: "#depoimentos", label: "Depoimentos" },
  { href: "#localizacao", label: "Localização" },
];

export function Header({
  brand,
  whatsapp,
  message,
  instagram,
}: {
  brand: string;
  whatsapp: string;
  message: string;
  instagram?: string;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="nav-pill">
        <a href="#top" className="brand" aria-label={brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-spa.png" alt={brand} className="brand-logo" />
        </a>

        <nav className={`nav-links ${open ? "open" : ""}`}>
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          {instagram && (
            <a
              className="nav-ig-mobile"
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
            >
              <InstagramIcon size={17} /> Instagram
            </a>
          )}
          <a
            className="btn btn-primary nav-cta-mobile"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
          >
            Fale conosco
          </a>
        </nav>

        <div className="nav-actions">
          {instagram && (
            <a
              className="nav-ig"
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${brand} no Instagram`}
              title="Siga no Instagram"
            >
              <InstagramIcon />
            </a>
          )}
          <a
            className="btn btn-primary nav-cta"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
          >
            Fale conosco
          </a>
        </div>

        <button
          className="nav-toggle"
          aria-label="Abrir menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}

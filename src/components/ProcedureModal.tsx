"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

/* Casca do modal usada pela rota interceptada. Fecha voltando
   no histórico (router.back), por ESC ou clique no fundo. */
export function ProcedureModal({ children }: { children: ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.back();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [router]);

  return (
    <div
      className="pd-modal-backdrop"
      onClick={() => router.back()}
      role="dialog"
      aria-modal="true"
    >
      <div className="pd-modal" onClick={(e) => e.stopPropagation()}>
        <button
          className="pd-close"
          onClick={() => router.back()}
          aria-label="Fechar"
        >
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}

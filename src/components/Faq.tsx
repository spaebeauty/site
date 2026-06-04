"use client";

import { useState } from "react";
import { faqItems as items } from "@/lib/faq";

export function Faq() {
  const [active, setActive] = useState<number | null>(0);
  return (
    <div className="faq">
      {items.map((it, i) => {
        const open = active === i;
        return (
          <div key={i} className={`faq-item ${open ? "open" : ""}`}>
            <button
              className="faq-q"
              onClick={() => setActive(open ? null : i)}
              aria-expanded={open}
            >
              <span>{it.q}</span>
              <span className="faq-icon">{open ? "–" : "+"}</span>
            </button>
            <div className="faq-a" style={{ maxHeight: open ? 240 : 0 }}>
              <p>{it.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

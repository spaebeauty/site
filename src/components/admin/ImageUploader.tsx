"use client";

import { useRef, useState } from "react";

/* Upload de imagem reutilizável. Envia para /api/upload e
   devolve a URL via onChange. */
export function ImageUploader({
  value,
  onChange,
  label = "Imagem",
}: {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");

  async function handleFile(file: File) {
    setErr("");
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    setUploading(false);
    if (res.ok) {
      const data = await res.json();
      onChange(data.url);
    } else {
      const data = await res.json().catch(() => ({}));
      setErr(data.error || "Falha no upload.");
    }
  }

  return (
    <div className="field">
      <label>{label}</label>
      <div className="uploader">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="thumb" src={value} alt="Pré-visualização" />
        ) : (
          <div className="thumb">sem imagem</div>
        )}
        <div className="uploader-actions">
          <button
            type="button"
            className="file-btn"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? "Enviando..." : value ? "Trocar imagem" : "Enviar imagem"}
          </button>
          {value && (
            <button
              type="button"
              className="file-btn"
              onClick={() => onChange("")}
            >
              Remover
            </button>
          )}
          {err && <span style={{ color: "#a3362c", fontSize: "0.82rem" }}>{err}</span>}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

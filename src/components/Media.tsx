import Image from "next/image";

/* Exibe a imagem quando existir; caso contrário, um placeholder
   elegante com gradiente da marca + rótulo. Assim a página fica
   bonita mesmo antes de a profissional subir as fotos reais.

   Usa next/image em modo `fill`: o Next redimensiona e converte para
   WebP/AVIF sob demanda, servindo só o tamanho que aquele slot precisa.
   Por isso todo container que envolve um Media precisa ter
   `position: relative` (ou absolute/sticky) e uma altura definida. */

export function Media({
  src,
  alt,
  label,
  className,
  sizes = "100vw",
  priority = false,
}: {
  src?: string;
  alt: string;
  label?: string;
  className?: string;
  /** Largura que a imagem ocupa no layout, por breakpoint. Evita que o
      navegador baixe uma variante maior do que o slot realmente usa. */
  sizes?: string;
  /** Só para imagens acima da dobra (o hero). Desliga o lazy loading. */
  priority?: boolean;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={className}
      />
    );
  }
  return (
    <div className={`media-placeholder ${className || ""}`} aria-label={alt}>
      <svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 2c1.6 2.2 2.4 4.2 2.4 6 0 1.3-.5 2.4-1.3 3.2 1.9-.3 3.6-1.2 5.2-2.7-.2 3.3-1.8 5.7-4.4 7 .1.5.1 1 .1 1.5 0 .5 0 1-.1 1.5 2.6 1.3 4.2 3.7 4.4 7-1.6-1.5-3.3-2.4-5.2-2.7.8.8 1.3 1.9 1.3 3.2 0 1.8-.8 3.8-2.4 6-1.6-2.2-2.4-4.2-2.4-6 0-1.3.5-2.4 1.3-3.2-1.9.3-3.6 1.2-5.2 2.7.2-3.3 1.8-5.7 4.4-7-.1-.5-.1-1-.1-1.5 0-.5 0-1 .1-1.5C5.8 13.7 4.2 11.3 4 8c1.6 1.5 3.3 2.4 5.2 2.7C8.4 9.9 7.9 8.8 7.9 7.5c0-1.8.8-3.8 2.4-6L12 2Z"
        />
      </svg>
      {label && <span>{label}</span>}
    </div>
  );
}

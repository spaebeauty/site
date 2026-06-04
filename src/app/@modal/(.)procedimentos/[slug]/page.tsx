import { getContent } from "@/lib/content";
import { ProcedureDetail } from "@/components/ProcedureDetail";
import { ProcedureModal } from "@/components/ProcedureModal";
import "../../../landing.css";
import "../../../procedimentos/[slug]/procedimento.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

/* Versão interceptada: quando a visitante clica num procedimento
   a partir da home, abre como modal (sem recarregar a página).
   O acesso direto à URL cai na página real e indexável. */
export default async function ProcedureModalPage({ params }: Props) {
  const { slug } = await params;
  const c = await getContent();
  const p = c.procedures.find((x) => x.slug === slug);
  if (!p) return null;

  const wa = `https://wa.me/${c.contact.whatsapp}?text=${encodeURIComponent(
    `Olá! Tenho interesse em ${p.name}. Gostaria de agendar uma avaliação.`
  )}`;

  return (
    <ProcedureModal>
      <ProcedureDetail procedure={p} whatsappHref={wa} />
    </ProcedureModal>
  );
}

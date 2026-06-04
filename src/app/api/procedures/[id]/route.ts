import { NextRequest, NextResponse } from "next/server";
import {
  getContent,
  saveContent,
  uniqueSlug,
  type Procedure,
} from "@/lib/content";
import { requireAuth } from "@/lib/guard";

type Params = { params: Promise<{ id: string }> };

/** Edita um procedimento existente. */
export async function PUT(req: NextRequest, { params }: Params) {
  if (!(await requireAuth())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const { id } = await params;
  const body = (await req.json()) as Partial<Procedure>;
  const content = await getContent();
  const idx = content.procedures.findIndex((p) => p.id === id);
  if (idx < 0) {
    return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  }
  const current = content.procedures[idx];
  const benefits = Array.isArray(body.benefits)
    ? body.benefits.filter(Boolean)
    : current.benefits;
  // Recalcula o slug se foi enviado um novo (ou se mudou o nome e o slug ficou vazio).
  const slugBase = body.slug || current.slug || body.name || current.name;
  const slug = uniqueSlug(slugBase, content.procedures, id);

  content.procedures[idx] = {
    ...current,
    ...body,
    id,
    benefits,
    slug,
  };
  await saveContent(content);
  return NextResponse.json(content.procedures[idx]);
}

/** Exclui um procedimento. */
export async function DELETE(_req: NextRequest, { params }: Params) {
  if (!(await requireAuth())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const { id } = await params;
  const content = await getContent();
  const before = content.procedures.length;
  content.procedures = content.procedures.filter((p) => p.id !== id);
  if (content.procedures.length === before) {
    return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  }
  await saveContent(content);
  return NextResponse.json({ ok: true });
}

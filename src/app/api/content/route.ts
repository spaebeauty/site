import { NextRequest, NextResponse } from "next/server";
import { getContent, saveContent, type Content } from "@/lib/content";
import { requireAuth } from "@/lib/guard";

export async function GET() {
  const content = await getContent();
  return NextResponse.json(content);
}

/** Atualiza blocos de texto/imagem: brand, hero, about, contact. */
export async function PUT(req: NextRequest) {
  if (!(await requireAuth())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const body = (await req.json()) as Partial<Content>;
  const content = await getContent();

  const next: Content = {
    ...content,
    brand: { ...content.brand, ...(body.brand || {}) },
    hero: { ...content.hero, ...(body.hero || {}) },
    about: { ...content.about, ...(body.about || {}) },
    contact: { ...content.contact, ...(body.contact || {}) },
  };

  await saveContent(next);
  return NextResponse.json(next);
}

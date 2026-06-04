import { NextRequest, NextResponse } from "next/server";
import { getContent, saveContent } from "@/lib/content";
import { requireAuth } from "@/lib/guard";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_req: NextRequest, { params }: Params) {
  if (!(await requireAuth())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const { id } = await params;
  const content = await getContent();
  const before = content.testimonials.length;
  content.testimonials = content.testimonials.filter((t) => t.id !== id);
  if (content.testimonials.length === before) {
    return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  }
  await saveContent(content);
  return NextResponse.json({ ok: true });
}

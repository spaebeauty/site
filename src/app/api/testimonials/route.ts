import { NextRequest, NextResponse } from "next/server";
import { getContent, saveContent, uid, type Testimonial } from "@/lib/content";
import { requireAuth } from "@/lib/guard";

export async function GET() {
  const content = await getContent();
  return NextResponse.json(content.testimonials);
}

export async function POST(req: NextRequest) {
  if (!(await requireAuth())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const body = (await req.json()) as Partial<Testimonial>;
  if (!body.text) {
    return NextResponse.json({ error: "Texto é obrigatório." }, { status: 400 });
  }
  const content = await getContent();
  const t: Testimonial = {
    id: uid(),
    name: body.name || "Cliente",
    text: body.text,
    procedure: body.procedure || "",
  };
  content.testimonials.push(t);
  await saveContent(content);
  return NextResponse.json(t, { status: 201 });
}

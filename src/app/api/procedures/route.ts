import { NextRequest, NextResponse } from "next/server";
import {
  getContent,
  saveContent,
  uid,
  uniqueSlug,
  type Procedure,
} from "@/lib/content";
import { requireAuth } from "@/lib/guard";

export async function GET() {
  const content = await getContent();
  return NextResponse.json(content.procedures);
}

/** Adiciona um novo procedimento. */
export async function POST(req: NextRequest) {
  if (!(await requireAuth())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const body = (await req.json()) as Partial<Procedure>;
  if (!body.name) {
    return NextResponse.json({ error: "Nome é obrigatório." }, { status: 400 });
  }
  const content = await getContent();
  const procedure: Procedure = {
    id: uid(),
    slug: uniqueSlug(body.slug || body.name, content.procedures),
    name: body.name,
    category: (body.category as Procedure["category"]) || "Corporal",
    description: body.description || "",
    details: body.details || "",
    benefits: Array.isArray(body.benefits)
      ? body.benefits.filter(Boolean)
      : [],
    image: body.image || "",
    featured: Boolean(body.featured),
  };
  content.procedures.push(procedure);
  await saveContent(content);
  return NextResponse.json(procedure, { status: 201 });
}

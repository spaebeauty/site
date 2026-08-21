import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import sharp from "sharp";
import { requireAuth } from "@/lib/guard";
import { uid } from "@/lib/content";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_BYTES = 6 * 1024 * 1024; // 6 MB

/** Recebe um arquivo de imagem e salva em /public/uploads. */
export async function POST(req: NextRequest) {
  if (!(await requireAuth())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Arquivo ausente." }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: "Formato inválido. Use JPG, PNG ou WebP." },
      { status: 400 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Imagem muito grande (máx. 6 MB)." },
      { status: 400 }
    );
  }

  const original = Buffer.from(await file.arrayBuffer());

  /* Comprime na entrada em vez de guardar o arquivo cru. Uma foto de
     celular chega com 3–5 MB e 4000px de largura; neste layout nenhuma
     imagem é exibida acima de ~1400px. Redimensionar e converter para
     WebP na hora do upload derruba o arquivo em ~90% e evita que o
     otimizador do Next tenha que decodificar um PNG gigante a cada
     variante nova — que é o que estoura a memória do container. */
  const MAX_WIDTH = 1600;
  let bytes: Buffer;
  let ext: string;

  try {
    const img = sharp(original, { failOn: "none" }).rotate(); // respeita EXIF
    const meta = await img.metadata();

    bytes = await img
      .resize({
        width: Math.min(meta.width || MAX_WIDTH, MAX_WIDTH),
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer();
    ext = "webp";
  } catch {
    // Se o sharp não der conta do arquivo, guarda o original em vez de
    // recusar o upload — a profissional não fica travada por causa disso.
    bytes = original;
    ext =
      file.type === "image/png"
        ? "png"
        : file.type === "image/webp"
        ? "webp"
        : file.type === "image/avif"
        ? "avif"
        : "jpg";
  }

  const filename = `${Date.now()}-${uid()}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, filename), bytes);

  return NextResponse.json({ url: `/uploads/${filename}` });
}

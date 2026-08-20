import { promises as fs } from "fs";
import path from "path";

/* ============================================================
   Camada de dados — persistência em arquivo JSON.
   Funciona em ambiente Node (next start / Docker / VPS).
   Em serverless (Vercel) o filesystem é efêmero: para produção
   nesse caso, trocar getContent/saveContent por um banco
   (ex.: Supabase) — a interface abaixo é a mesma.
   ============================================================ */

export type Procedure = {
  id: string;
  slug: string;
  name: string;
  category: "Facial" | "Corporal" | "Pós-Operatório" | "Bem-estar";
  description: string; // resumo curto (cards)
  details: string; // texto longo (modal / página) — indexável
  benefits: string[]; // lista de benefícios
  image: string;
  featured?: boolean;
};

export type Testimonial = {
  id: string;
  name: string;
  text: string;
  procedure?: string;
};

export type Content = {
  brand: { name: string; tagline: string };
  hero: { title: string; subtitle: string; image: string };
  about: { title: string; text: string; image: string };
  contact: {
    phone: string;
    whatsapp: string;
    whatsappMessage: string;
    address: string;
    hours: string;
    instagram: string;
    mapsEmbed: string;
    googleReviewsUrl: string;
  };
  procedures: Procedure[];
  testimonials: Testimonial[];
};

const DATA_PATH = path.join(process.cwd(), "data", "content.json");

let cache: Content | null = null; // v2

export async function getContent(): Promise<Content> {
  if (cache) return cache;
  try {
    const raw = await fs.readFile(DATA_PATH, "utf-8");
    cache = JSON.parse(raw) as Content;
  } catch {
    cache = seed;
    await saveContent(seed);
  }
  return cache!;
}

export async function saveContent(content: Content): Promise<void> {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, JSON.stringify(content, null, 2), "utf-8");
  cache = content;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** Converte um texto em slug amigável (sem acentos). */
export function slugify(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Garante um slug único dentro da lista de procedimentos. */
export function uniqueSlug(
  base: string,
  procedures: Procedure[],
  ignoreId?: string
): string {
  let slug = slugify(base) || uid();
  const taken = new Set(
    procedures.filter((p) => p.id !== ignoreId).map((p) => p.slug)
  );
  if (!taken.has(slug)) return slug;
  let i = 2;
  while (taken.has(`${slug}-${i}`)) i++;
  return `${slug}-${i}`;
}

/* ---------- Conteúdo inicial (seed) ---------- */
export const seed: Content = {
  brand: { name: "Spa & Beauty", tagline: "Centro de Estética" },
  hero: {
    title: "Tratamentos exclusivos para você",
    subtitle:
      "Cuidado profissional e atendimento individual com hora marcada, na Vila Juliana, em Piraquara. Realce sua beleza e bem-estar com quem entende de pele e corpo.",
    image: "",
  },
  about: {
    title: "Quem somos?",
    text: "Oferecemos um refúgio perfeito para você relaxar, se revitalizar e se reconectar. Cada atendimento é exclusivo e personalizado, com protocolos seguros e toda a atenção que você merece — para que saia renovada(a) e com a autoestima lá em cima.",
    image: "",
  },
  contact: {
    phone: "41998639063",
    whatsapp: "5541998639063",
    whatsappMessage: "Olá! Vim pelo site e gostaria de agendar uma avaliação.",
    address: "Rua Francisca Úrsula Simião, 329 — Vila Juliana, Piraquara/PR",
    hours: "Segunda a Sábado — somente com hora marcada",
    instagram: "https://www.instagram.com/spaebeautycentrodeestetica/",
    mapsEmbed:
      "https://www.google.com/maps?q=Rua+Francisca+%C3%9Arsula+Simi%C3%A3o,+329,+Vila+Juliana,+Piraquara+PR&output=embed",
    googleReviewsUrl:
      "https://www.google.com/search?q=spa+e+beaty&oq=spa&gs_lcrp=EgZjaHJvbWUqBggBEEUYOzIUCAAQRRgUGDkYhwIYsQMYyQMYgAQyBggBEEUYOzIICAIQRRgnGDsyDQgDEAAYkgMYgAQYigUyDQgEEAAYkgMYgAQYigUyDAgFEAAYQxiABBiKBTIGCAYQRRg9MgYIBxBFGDzSAQgxOTA1ajBqOagCBrACAfEFv5XuNgv2XIw&sourceid=chrome&ie=UTF-8#sv=CAESzQEKuQEStgEKd0FNbjMteVFQUHYzRWc5Y3h6UGs3T3VzX0h5cHZyQ3YwbWZmQm5WNlRkaktodU1MWTV2SHZXcFVPVWJkZjBxbnFJUGExWVBYaDNfeHR5SmE5bV82Y3pydDV5ZG1XY3pBb1M2TU40eVlLd0pkeTZsTE5oQ2ZqUHRzEhdkWlVoYXIzQVBPdWw1T1VQeXVXcS1RcxoiQUpLTEZtSVBvbDZwQlRvTWQtM0NkcDJLYmRqNFhlVkJKURIEODA1MRoBMyoAMAA4AUAAGAAgp7nLOEoCEAI",
  },
  procedures: [
    {
      id: uid(),
      slug: "limpeza-de-pele-piraquara",
      name: "Limpeza de Pele Profunda",
      category: "Facial",
      description:
        "Remove cravos, impurezas e células mortas, desobstruindo os poros e devolvendo o frescor à sua pele.",
      details:
        "A limpeza de pele profunda é o primeiro passo para uma pele saudável e bonita. O procedimento higieniza profundamente, remove cravos, espinhas, células mortas e impurezas acumuladas, desobstruindo os poros e preparando a pele para absorver melhor os tratamentos. Ideal para controlar a oleosidade, prevenir a acne e renovar o viço do rosto. Na avaliação, identificamos o seu tipo de pele e personalizamos cada etapa — da esfoliação à hidratação final.",
      benefits: [
        "Remove cravos, espinhas e impurezas",
        "Desobstrui os poros e controla a oleosidade",
        "Previne o surgimento de acne",
        "Renova o viço e a luminosidade da pele",
        "Indolor e para todos os tipos de pele",
      ],
      image: "",
    },
    {
      id: uid(),
      slug: "peeling-quimico-piraquara",
      name: "Peeling Químico Facial",
      category: "Facial",
      description:
        "Renovação celular que reduz manchas, marcas de acne e linhas finas, estimulando o colágeno.",
      details:
        "O peeling químico é um tratamento de renovação celular que aplica ativos específicos na pele para acelerar a troca das camadas superficiais. O resultado é uma pele mais uniforme, com redução de manchas, marcas de acne, melasma e linhas finas, além do estímulo natural à produção de colágeno. O protocolo é totalmente personalizado conforme o seu tipo de pele e objetivo, com profundidade ajustada para a sua segurança.",
      benefits: [
        "Reduz manchas, melasma e marcas de acne",
        "Suaviza linhas finas e rugas",
        "Estimula a produção de colágeno",
        "Uniformiza o tom e a textura da pele",
        "Protocolo personalizado e seguro",
      ],
      image: "",
    },
    {
      id: uid(),
      slug: "massagem-modeladora-piraquara",
      name: "Massagem Modeladora",
      category: "Corporal",
      description:
        "Técnica manual que ajuda a modelar o corpo, reduzir medidas, combater a celulite e a retenção de líquidos.",
      details:
        "A massagem modeladora é uma técnica manual intensa e direcionada que atua no contorno corporal. Com manobras firmes, ajuda a mobilizar a gordura localizada, combater a celulite, reduzir medidas e melhorar a retenção de líquidos. Também ativa a circulação, oxigena os tecidos e deixa a pele mais firme e tonificada. Os resultados aparecem de forma progressiva e são potencializados quando associada à Corrente Russa e a hábitos saudáveis.",
      benefits: [
        "Ajuda a reduzir medidas e modelar o corpo",
        "Combate a celulite e a gordura localizada",
        "Melhora a retenção de líquidos (desincha)",
        "Ativa a circulação e tonifica a pele",
        "Ótima combinada com a Corrente Russa",
      ],
      image: "",
    },
    {
      id: uid(),
      slug: "corrente-russa-piraquara",
      name: "Corrente Russa",
      category: "Corporal",
      description:
        "Eletroestimulação que tonifica a musculatura, combate a flacidez e define o corpo — a ginástica passiva.",
      details:
        "A Corrente Russa é uma eletroestimulação muscular que provoca contrações semelhantes às de um exercício físico — por isso é conhecida como ginástica passiva. Tonifica e fortalece a musculatura, combate a flacidez e ajuda na definição do corpo. A intensidade é sempre ajustada ao seu conforto e o tratamento costuma ser combinado com a massagem modeladora para potencializar os resultados.",
      benefits: [
        "Tonifica e fortalece a musculatura",
        "Combate a flacidez corporal",
        "Define o contorno do corpo",
        "Não dói — intensidade ajustável",
        "Potencializa a massagem modeladora",
      ],
      image: "",
    },
    {
      id: uid(),
      slug: "pump-up-levanta-bumbum-piraquara",
      name: "Pump Up — Levanta Bumbum",
      category: "Corporal",
      description:
        "Procedimento não invasivo que estimula os glúteos com sucção e massagem, com efeito lifting imediato.",
      details:
        "O Pump Up é o procedimento não invasivo que levanta e empina os glúteos sem cirurgia. Com um aparelho de sucção e massagem, estimula a região glútea por compressão e descompressão, ativando a circulação, o sistema linfático e a produção de colágeno. O efeito lifting, com mais volume e firmeza, é imediato — porém temporário, por isso indicamos sessões regulares para manter o resultado.",
      benefits: [
        "Efeito lifting imediato nos glúteos",
        "Mais volume e firmeza no bumbum",
        "Estimula colágeno e circulação local",
        "Não invasivo, indolor e sem recuperação",
        "Resultado mantido com sessões regulares",
      ],
      image: "",
    },
    {
      id: uid(),
      slug: "ventosaterapia-piraquara",
      name: "Ventosaterapia Corporal",
      category: "Corporal",
      description:
        "As ventosas ativam a circulação, ajudam a soltar a gordura localizada e melhoram a celulite e as estrias.",
      details:
        "A ventosaterapia utiliza copos de sucção que criam um vácuo sobre a pele, puxando suavemente os tecidos. Essa ação ativa a circulação sanguínea e linfática, ajuda a mobilizar a gordura localizada, melhora o aspecto da celulite e das estrias e contribui para desinchar o corpo, eliminando líquidos e toxinas. Um tratamento não invasivo com resultados visíveis na firmeza e na textura da pele.",
      benefits: [
        "Melhora o aspecto da celulite e estrias",
        "Ajuda a mobilizar a gordura localizada",
        "Ativa a circulação e desincha o corpo",
        "Estimula a eliminação de toxinas",
        "Tonifica e dá firmeza à pele",
      ],
      image: "",
    },
    {
      id: uid(),
      slug: "drenagem-linfatica-pos-operatorio-piraquara",
      name: "Drenagem Linfática Pós-Operatório",
      category: "Pós-Operatório",
      featured: true,
      description:
        "Recuperação mais rápida e confortável após cirurgia plástica: reduz inchaço, previne fibroses e alivia dores.",
      details:
        "A drenagem linfática pós-operatória é fundamental para uma recuperação mais rápida, confortável e segura após cirurgias plásticas como lipoaspiração, abdominoplastia e mamoplastia. Com manobras suaves e técnica especializada, estimula o sistema linfático a eliminar o líquido retido, reduz o inchaço, previne fibroses e aderências, alivia dores e potencializa o resultado final da sua cirurgia. As sessões iniciam após a liberação médica — geralmente entre o 5º e o 8º dia — e o protocolo é adaptado a cada fase da sua recuperação.",
      benefits: [
        "Reduz o inchaço e o líquido retido",
        "Previne fibroses e aderências",
        "Alivia dores e desconfortos do pós-operatório",
        "Acelera a recuperação",
        "Potencializa o resultado da cirurgia",
      ],
      image: "",
    },
    {
      id: uid(),
      slug: "cone-hindu-piraquara",
      name: "Cone Hindú",
      category: "Bem-estar",
      description:
        "Técnica milenar de relaxamento com calor suave na região auricular, para bem-estar e alívio das tensões.",
      details:
        "O Cone Hindú é uma técnica milenar de relaxamento que utiliza o calor suave de cones naturais aplicados na região dos ouvidos. O ritual proporciona uma profunda sensação de bem-estar, ajuda a aliviar tensões e cria um momento de pausa e autocuidado para a mente. É um procedimento de relaxamento e bem-estar — uma experiência sensorial para desacelerar.",
      benefits: [
        "Relaxamento profundo e alívio de tensões",
        "Sensação de bem-estar e leveza",
        "Momento de autocuidado e pausa",
        "Ritual sensorial com calor suave",
      ],
      image: "",
    },
  ],
  testimonials: [
    {
      id: uid(),
      name: "Kael Ramos",
      text: "10 estrelas!!! Ótimo atendimento, honestidade no trabalho, ambiente limpo e organizado e o resultado do procedimento que fiz ficou muito melhor do que eu esperava.",
      procedure: "",
    },
    {
      id: uid(),
      name: "Neide Rodrigues",
      text: "Profissional altamente qualificada, excelente, atenciosa, caprichosa, capacitada, muito competente. Super indicada 🥰🥰🥰🥰🌹",
      procedure: "",
    },
    {
      id: uid(),
      name: "Samara Domaredzki",
      text: "A Tati foi maravilhosa comigo, eu estava com muitas dores no pescoço e ombros, fazia anos, dores insuportáveis! Hoje, na primeira sessão já senti um alívio de 100%, nunca me senti tão leve e descansada! Ela é atenciosa, sensível e perfeita na sua técnica! Ambiente tranquilo, acolhedor 🤍 Super indico!!",
      procedure: "",
    },
    {
      id: uid(),
      name: "Jennifer Ravedutti",
      text: "Atendimento excelente! As profissionais que atendem no espaço são ótimas! Tiram todas as dúvidas e estão sempre dispostas a ajudar a entender os procedimentos e também o que se encaixa melhor para o seu objetivo, além de ser um espaço super aconchegante. Super indico!",
      procedure: "",
    },
    {
      id: uid(),
      name: "Jheimison Silva",
      text: "Ótimo espaço, o melhor da região, pessoas extremamente profissionais 😊",
      procedure: "",
    },
  ],
};

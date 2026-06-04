"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ImageUploader } from "@/components/admin/ImageUploader";
import type { Content, Procedure, Testimonial } from "@/lib/content";
import "./admin.css";

type Tab = "procedimentos" | "conteudo" | "depoimentos";
const CATEGORIES: Procedure["category"][] = [
  "Facial",
  "Corporal",
  "Pós-Operatório",
  "Bem-estar",
];

const emptyProc = (): Partial<Procedure> => ({
  name: "",
  category: "Corporal",
  description: "",
  details: "",
  benefits: [],
  image: "",
  featured: false,
});

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("procedimentos");
  const [content, setContent] = useState<Content | null>(null);
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null);

  // edição de procedimento
  const [editing, setEditing] = useState<Partial<Procedure> | null>(null);

  // novo depoimento
  const [newTesti, setNewTesti] = useState<Partial<Testimonial>>({
    name: "",
    text: "",
    procedure: "",
  });

  useEffect(() => {
    fetch("/api/content")
      .then((r) => r.json())
      .then(setContent);
  }, []);

  function flash(msg: string, err = false) {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 2600);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  /* ---------- Conteúdo (hero/about/contact/brand) ---------- */
  async function saveContent() {
    if (!content) return;
    const res = await fetch("/api/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brand: content.brand,
        hero: content.hero,
        about: content.about,
        contact: content.contact,
      }),
    });
    if (res.ok) flash("Conteúdo salvo com sucesso!");
    else flash("Erro ao salvar.", true);
  }

  /* ---------- Procedimentos ---------- */
  async function saveProcedure() {
    if (!editing || !content) return;
    if (!editing.name?.trim()) return flash("Informe o nome.", true);

    if (editing.id) {
      const res = await fetch(`/api/procedures/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        const updated = await res.json();
        setContent({
          ...content,
          procedures: content.procedures.map((p) =>
            p.id === updated.id ? updated : p
          ),
        });
        flash("Procedimento atualizado!");
      } else flash("Erro ao atualizar.", true);
    } else {
      const res = await fetch("/api/procedures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        const created = await res.json();
        setContent({ ...content, procedures: [...content.procedures, created] });
        flash("Procedimento adicionado!");
      } else flash("Erro ao adicionar.", true);
    }
    setEditing(null);
  }

  async function deleteProcedure(id: string) {
    if (!content) return;
    if (!confirm("Excluir este procedimento? Esta ação não pode ser desfeita."))
      return;
    const res = await fetch(`/api/procedures/${id}`, { method: "DELETE" });
    if (res.ok) {
      setContent({
        ...content,
        procedures: content.procedures.filter((p) => p.id !== id),
      });
      flash("Procedimento excluído.");
    } else flash("Erro ao excluir.", true);
  }

  /* ---------- Depoimentos ---------- */
  async function addTestimonial() {
    if (!content) return;
    if (!newTesti.text?.trim()) return flash("Escreva o depoimento.", true);
    const res = await fetch("/api/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTesti),
    });
    if (res.ok) {
      const created = await res.json();
      setContent({ ...content, testimonials: [...content.testimonials, created] });
      setNewTesti({ name: "", text: "", procedure: "" });
      flash("Depoimento adicionado!");
    } else flash("Erro ao adicionar.", true);
  }

  async function deleteTestimonial(id: string) {
    if (!content) return;
    const res = await fetch(`/api/testimonials/${id}`, { method: "DELETE" });
    if (res.ok) {
      setContent({
        ...content,
        testimonials: content.testimonials.filter((t) => t.id !== id),
      });
      flash("Depoimento excluído.");
    } else flash("Erro ao excluir.", true);
  }

  if (!content) {
    return (
      <div className="admin-shell login-wrap">
        <p style={{ color: "var(--text-muted)" }}>Carregando painel...</p>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      {/* Topbar */}
      <div className="admin-top">
        <div className="admin-top-inner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-spa.png" alt={content.brand.name} className="admin-logo" />
          <span className="tag">Painel</span>
          <span className="spacer" />
          <a className="btn btn-ghost" href="/" target="_blank" style={{ padding: "0.55rem 1.1rem" }}>
            Ver site
          </a>
          <button className="btn btn-primary" onClick={logout} style={{ padding: "0.55rem 1.1rem" }}>
            Sair
          </button>
        </div>
      </div>

      <main className="admin-main">
        <div className="admin-tabs">
          <button
            className={`admin-tab ${tab === "procedimentos" ? "active" : ""}`}
            onClick={() => setTab("procedimentos")}
          >
            Procedimentos
          </button>
          <button
            className={`admin-tab ${tab === "conteudo" ? "active" : ""}`}
            onClick={() => setTab("conteudo")}
          >
            Conteúdo &amp; Imagens
          </button>
          <button
            className={`admin-tab ${tab === "depoimentos" ? "active" : ""}`}
            onClick={() => setTab("depoimentos")}
          >
            Depoimentos
          </button>
        </div>

        {/* ================= PROCEDIMENTOS ================= */}
        {tab === "procedimentos" && (
          <div className="panel">
            <h2>Procedimentos</h2>
            <p className="hint">
              Adicione, edite ou exclua os procedimentos exibidos no site. As
              alterações aparecem imediatamente para os visitantes.
            </p>

            <div className="proc-admin-list">
              {content.procedures.map((p) => (
                <div className="proc-row" key={p.id}>
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="row-thumb" src={p.image} alt={p.name} />
                  ) : (
                    <div className="row-thumb">sem foto</div>
                  )}
                  <div className="row-info">
                    <span className="row-cat">{p.category}</span>
                    <strong>{p.name}</strong>
                  </div>
                  <div className="row-actions">
                    <button className="icon-btn" title="Editar" onClick={() => setEditing(p)}>
                      ✎
                    </button>
                    <button
                      className="icon-btn danger"
                      title="Excluir"
                      onClick={() => deleteProcedure(p.id)}
                    >
                      🗑
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="add-block" style={{ marginTop: 22 }}>
              <button className="btn btn-primary" onClick={() => setEditing(emptyProc())}>
                + Adicionar procedimento
              </button>
            </div>
          </div>
        )}

        {/* ================= CONTEÚDO ================= */}
        {tab === "conteudo" && (
          <>
            <div className="panel">
              <h2>Identidade</h2>
              <p className="hint">Nome e descrição curta da marca.</p>
              <div className="grid-2">
                <div className="field">
                  <label>Nome da clínica</label>
                  <input
                    value={content.brand.name}
                    onChange={(e) =>
                      setContent({ ...content, brand: { ...content.brand, name: e.target.value } })
                    }
                  />
                </div>
                <div className="field">
                  <label>Slogan / categoria</label>
                  <input
                    value={content.brand.tagline}
                    onChange={(e) =>
                      setContent({ ...content, brand: { ...content.brand, tagline: e.target.value } })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="panel">
              <h2>Topo do site (Hero)</h2>
              <p className="hint">Título, texto e imagem de fundo principal.</p>
              <div className="field">
                <label>Título</label>
                <input
                  value={content.hero.title}
                  onChange={(e) =>
                    setContent({ ...content, hero: { ...content.hero, title: e.target.value } })
                  }
                />
              </div>
              <div className="field">
                <label>Subtítulo</label>
                <textarea
                  value={content.hero.subtitle}
                  onChange={(e) =>
                    setContent({ ...content, hero: { ...content.hero, subtitle: e.target.value } })
                  }
                />
              </div>
              <ImageUploader
                label="Imagem de fundo do topo"
                value={content.hero.image}
                onChange={(url) =>
                  setContent({ ...content, hero: { ...content.hero, image: url } })
                }
              />
            </div>

            <div className="panel">
              <h2>Quem somos</h2>
              <div className="field">
                <label>Título</label>
                <input
                  value={content.about.title}
                  onChange={(e) =>
                    setContent({ ...content, about: { ...content.about, title: e.target.value } })
                  }
                />
              </div>
              <div className="field">
                <label>Texto</label>
                <textarea
                  value={content.about.text}
                  onChange={(e) =>
                    setContent({ ...content, about: { ...content.about, text: e.target.value } })
                  }
                />
              </div>
              <ImageUploader
                label="Imagem da seção"
                value={content.about.image}
                onChange={(url) =>
                  setContent({ ...content, about: { ...content.about, image: url } })
                }
              />
            </div>

            <div className="panel">
              <h2>Contato &amp; localização</h2>
              <div className="grid-2">
                <div className="field">
                  <label>Telefone (só números)</label>
                  <input
                    value={content.contact.phone}
                    onChange={(e) =>
                      setContent({ ...content, contact: { ...content.contact, phone: e.target.value } })
                    }
                  />
                </div>
                <div className="field">
                  <label>WhatsApp (55 + DDD + número)</label>
                  <input
                    value={content.contact.whatsapp}
                    onChange={(e) =>
                      setContent({ ...content, contact: { ...content.contact, whatsapp: e.target.value } })
                    }
                  />
                </div>
              </div>
              <div className="field">
                <label>Endereço</label>
                <input
                  value={content.contact.address}
                  onChange={(e) =>
                    setContent({ ...content, contact: { ...content.contact, address: e.target.value } })
                  }
                />
              </div>
              <div className="grid-2">
                <div className="field">
                  <label>Horário</label>
                  <input
                    value={content.contact.hours}
                    onChange={(e) =>
                      setContent({ ...content, contact: { ...content.contact, hours: e.target.value } })
                    }
                  />
                </div>
                <div className="field">
                  <label>Instagram (URL)</label>
                  <input
                    value={content.contact.instagram}
                    onChange={(e) =>
                      setContent({ ...content, contact: { ...content.contact, instagram: e.target.value } })
                    }
                  />
                </div>
              </div>
              <div className="field">
                <label>Link das avaliações no Google</label>
                <input
                  value={content.contact.googleReviewsUrl}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contact: { ...content.contact, googleReviewsUrl: e.target.value },
                    })
                  }
                  placeholder="Cole aqui o link do seu perfil/avaliações no Google"
                />
              </div>
              <div className="field">
                <label>Mensagem inicial do WhatsApp</label>
                <input
                  value={content.contact.whatsappMessage}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contact: { ...content.contact, whatsappMessage: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <button className="btn btn-primary" onClick={saveContent}>
              Salvar todas as alterações
            </button>
          </>
        )}

        {/* ================= DEPOIMENTOS ================= */}
        {tab === "depoimentos" && (
          <div className="panel">
            <h2>Depoimentos</h2>
            <p className="hint">Adicione avaliações reais de clientes.</p>

            <div className="proc-admin-list" style={{ marginBottom: 24 }}>
              {content.testimonials.map((t) => (
                <div className="proc-row" key={t.id} style={{ gridTemplateColumns: "1fr auto" }}>
                  <div className="row-info">
                    <strong>{t.name}</strong>
                    <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>“{t.text}”</p>
                    {t.procedure && <span className="row-cat">{t.procedure}</span>}
                  </div>
                  <div className="row-actions">
                    <button
                      className="icon-btn danger"
                      onClick={() => deleteTestimonial(t.id)}
                      title="Excluir"
                    >
                      🗑
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="add-block">
              <h3 style={{ fontSize: "1.2rem", marginBottom: 14 }}>Novo depoimento</h3>
              <div className="grid-2">
                <div className="field">
                  <label>Nome da cliente</label>
                  <input
                    value={newTesti.name}
                    onChange={(e) => setNewTesti({ ...newTesti, name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Procedimento (opcional)</label>
                  <input
                    value={newTesti.procedure}
                    onChange={(e) => setNewTesti({ ...newTesti, procedure: e.target.value })}
                  />
                </div>
              </div>
              <div className="field">
                <label>Depoimento</label>
                <textarea
                  value={newTesti.text}
                  onChange={(e) => setNewTesti({ ...newTesti, text: e.target.value })}
                />
              </div>
              <button className="btn btn-primary" onClick={addTestimonial}>
                + Adicionar depoimento
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ---------- Modal de procedimento ---------- */}
      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="serif">
              {editing.id ? "Editar procedimento" : "Novo procedimento"}
            </h3>
            <div className="field">
              <label>Nome</label>
              <input
                value={editing.name || ""}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                autoFocus
              />
            </div>
            <div className="field">
              <label>Categoria</label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value as Procedure["category"] })
                }
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Resumo curto (aparece nos cards)</label>
              <textarea
                value={editing.description || ""}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Uma frase que resume o procedimento."
              />
            </div>
            <div className="field">
              <label>Descrição detalhada (modal e página de SEO)</label>
              <textarea
                style={{ minHeight: 130 }}
                value={editing.details || ""}
                onChange={(e) => setEditing({ ...editing, details: e.target.value })}
                placeholder="Texto completo, com o que é, indicações e como funciona. Esse conteúdo é o que o Google indexa."
              />
            </div>
            <div className="field">
              <label>Benefícios (um por linha)</label>
              <textarea
                style={{ minHeight: 110 }}
                value={(editing.benefits || []).join("\n")}
                onChange={(e) =>
                  setEditing({ ...editing, benefits: e.target.value.split("\n") })
                }
                placeholder={"Reduz o inchaço\nPreviene fibroses\nAlivia dores"}
              />
            </div>
            <div className="field">
              <label>Endereço da página (slug) — opcional</label>
              <input
                value={editing.slug || ""}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                placeholder="deixe em branco para gerar automaticamente"
              />
            </div>
            <ImageUploader
              label="Imagem do procedimento"
              value={editing.image}
              onChange={(url) => setEditing({ ...editing, image: url })}
            />
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setEditing(null)}>
                Cancelar
              </button>
              <button className="btn btn-primary" onClick={saveProcedure}>
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`toast ${toast.err ? "err" : ""}`}>{toast.msg}</div>}
    </div>
  );
}

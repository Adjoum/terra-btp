"use client";

import { useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";

import { MiniCarousel } from "@/components/MiniCarousel";
import {
  createWork,
  deleteWork,
  listWorks,
  updateWork,
} from "@/lib/client";
import type { Work } from "@/lib/types";

import { ImageUploader } from "./ImageUploader";

const CATS = ["Bâtiment", "Lotissement", "Finitions", "Rénovation", "Divers"];

const EMPTY = {
  title: "",
  category: "Bâtiment",
  location: "",
  year: new Date().getFullYear(),
  surface: "",
  description: "",
  images: [] as string[],
  order: 0,
};

export function WorksManager() {
  const [works, setWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ ...EMPTY });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const refresh = async () => {
    setLoading(true);
    setWorks(await listWorks());
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const startCreate = () => {
    setForm({ ...EMPTY });
    setEditingId(null);
    setShowForm(true);
  };

  const startEdit = (w: Work) => {
    setForm({
      title: w.title,
      category: w.category,
      location: w.location,
      year: w.year,
      surface: w.surface,
      description: w.description,
      images: w.images ?? [],
      order: w.order,
    });
    setEditingId(w.id);
    setShowForm(true);
  };

  const save = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    const ok = editingId
      ? await updateWork(editingId, form)
      : await createWork(form);
    setSaving(false);
    if (ok) {
      setShowForm(false);
      setForm({ ...EMPTY });
      setEditingId(null);
      refresh();
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Supprimer cette œuvre ?")) return;
    if (await deleteWork(id)) refresh();
  };

  const field =
    "w-full rounded-xl border border-concrete/20 bg-ink-700 px-4 py-3 text-bone placeholder:text-concrete/60 outline-none focus:border-amber-glow";

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold">Œuvres réalisées</h2>
          <p className="font-mono text-xs text-concrete">
            {works.length} œuvre(s) publiée(s)
          </p>
        </div>
        {!showForm && (
          <button onClick={startCreate} className="btn-terra">
            <Plus className="h-5 w-5" />
            Nouvelle œuvre
          </button>
        )}
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="glass mb-8 rounded-2xl p-6">
          <h3 className="mb-5 font-display text-lg font-bold">
            {editingId ? "Modifier l'œuvre" : "Ajouter une œuvre"}
          </h3>

          <p className="mb-2 font-mono text-xs uppercase tracking-widest text-concrete">
            Images (carrousel d'en-tête, 5 max)
          </p>
          <ImageUploader
            value={form.images}
            onChange={(urls) => set("images", urls)}
          />

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <input
              className={field}
              placeholder="Titre de l'œuvre"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
            />
            <select
              className={field}
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {CATS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              className={field}
              placeholder="Lieu (ex. San-Pédro)"
              value={form.location}
              onChange={(e) => set("location", e.target.value)}
            />
            <input
              className={field}
              type="number"
              placeholder="Année"
              value={form.year}
              onChange={(e) => set("year", parseInt(e.target.value) || 0)}
            />
            <input
              className={field}
              placeholder="Surface / quantité (ex. 320 m²)"
              value={form.surface}
              onChange={(e) => set("surface", e.target.value)}
            />
          </div>

          <textarea
            className={`${field} mt-4 min-h-24 resize-none`}
            placeholder="Description du chantier…"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />

          <div className="mt-5 flex gap-3">
            <button onClick={save} disabled={saving} className="btn-terra disabled:opacity-50">
              {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
              {editingId ? "Enregistrer" : "Publier"}
            </button>
            <button
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="btn-ghost"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Liste */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-amber-glow" />
        </div>
      ) : works.length === 0 ? (
        <p className="py-16 text-center text-concrete">
          Aucune œuvre pour l'instant. Cliquez sur « Nouvelle œuvre ».
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {works.map((w) => (
            <article
              key={w.id}
              className="overflow-hidden rounded-2xl border border-concrete/12 bg-ink-800"
            >
              <MiniCarousel
                images={w.images}
                alt={w.title}
                className="aspect-[4/3]"
              />
              <div className="p-5">
                <span className="font-mono text-[10px] uppercase tracking-widest text-amber-soft">
                  {w.category} · {w.year || "—"}
                </span>
                <h3 className="mt-1 font-display text-lg font-bold leading-snug">
                  {w.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-concrete">
                  {w.location} {w.surface && `· ${w.surface}`}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => startEdit(w)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-concrete/25 py-2 text-sm text-bone hover:border-amber-glow hover:text-amber-soft"
                  >
                    <Pencil className="h-4 w-4" />
                    Éditer
                  </button>
                  <button
                    onClick={() => remove(w.id)}
                    className="flex items-center justify-center rounded-lg border border-concrete/25 px-3 py-2 text-terra-300 hover:border-terra-400 hover:bg-terra-400/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

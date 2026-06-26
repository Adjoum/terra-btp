"use client";

import { useState } from "react";
import { Check, Loader2, Phone, MessageCircle, Mail } from "lucide-react";

import { Reveal } from "@/components/Reveal";
import { postContact } from "@/lib/api";
import { site } from "@/lib/site";

const TYPES = ["Bâtiment", "Lotissement", "Finitions", "Rénovation", "Autre"];

export function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    project_type: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">(
    "idle"
  );
  const [error, setError] = useState("");

  const update = (k: string, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    setStatus("loading");
    setError("");
    const res = await postContact(form);
    if (res.ok) {
      setStatus("ok");
      setForm({ name: "", email: "", phone: "", project_type: "", message: "" });
    } else {
      setStatus("error");
      setError(res.error ?? "Une erreur est survenue.");
    }
  };

  const field =
    "w-full rounded-xl border border-concrete/20 bg-ink-700 px-4 py-3 text-bone placeholder:text-concrete/60 outline-none transition-colors focus:border-amber-glow";

  return (
    <section id="contact" className="relative py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2">
        {/* Colonne gauche : accroche + coordonnées */}
        <Reveal>
          <p className="annotation mb-4">— Parlons de votre projet</p>
          <h2 className="font-display text-4xl font-extrabold uppercase leading-tight md:text-5xl">
            Un terrain, une idée ? <span className="gradient-text">On chiffre.</span>
          </h2>
          <p className="mt-5 max-w-md text-bone/70">
            Décrivez votre projet en deux lignes. On revient vers vous avec un
            premier avis et un rendez-vous sur site.
          </p>

          <div className="mt-10 space-y-3">
            <a
              href={`https://wa.me/${site.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              data-cursor="hover"
              className="glass hover-lift flex items-center gap-4 rounded-xl p-4"
            >
              <MessageCircle className="h-5 w-5 text-amber-glow" />
              <span className="font-mono text-sm">WhatsApp — réponse rapide</span>
            </a>
            <a
              href={`tel:${site.phone.replace(/\s/g, "")}`}
              data-cursor="hover"
              className="glass hover-lift flex items-center gap-4 rounded-xl p-4"
            >
              <Phone className="h-5 w-5 text-amber-glow" />
              <span className="font-mono text-sm">{site.phone}</span>
            </a>
            <a
              href={`mailto:${site.email}`}
              data-cursor="hover"
              className="glass hover-lift flex items-center gap-4 rounded-xl p-4"
            >
              <Mail className="h-5 w-5 text-amber-glow" />
              <span className="font-mono text-sm">{site.email}</span>
            </a>
          </div>
        </Reveal>

        {/* Colonne droite : formulaire */}
        <Reveal delay={0.1}>
          <div className="glass rounded-2xl p-6 md:p-8">
            {status === "ok" ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-terra-gradient text-ink">
                  <Check className="h-8 w-8" />
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold">
                  Demande reçue
                </h3>
                <p className="mt-2 text-bone/70">
                  On vous rappelle très vite. Merci de votre confiance.
                </p>
                <button
                  onClick={() => setStatus("idle")}
                  className="btn-ghost mt-8"
                  data-cursor="hover"
                >
                  Envoyer une autre demande
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    className={field}
                    placeholder="Votre nom"
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                  />
                  <input
                    className={field}
                    placeholder="Email"
                    type="email"
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                  />
                </div>
                <input
                  className={field}
                  placeholder="Téléphone (optionnel)"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                />

                <div>
                  <p className="mb-2 font-mono text-xs uppercase tracking-widest text-concrete">
                    Type de projet
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => update("project_type", t)}
                        data-cursor="hover"
                        className={`rounded-full px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors ${
                          form.project_type === t
                            ? "bg-terra-gradient text-ink"
                            : "border border-concrete/25 text-concrete hover:text-amber-soft"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  className={`${field} min-h-32 resize-none`}
                  placeholder="Décrivez votre projet…"
                  value={form.message}
                  onChange={(e) => update("message", e.target.value)}
                />

                {status === "error" && (
                  <p className="font-mono text-xs text-terra-300">{error}</p>
                )}

                <button
                  onClick={submit}
                  disabled={status === "loading"}
                  data-cursor="hover"
                  className="btn-terra w-full disabled:opacity-60"
                >
                  {status === "loading" ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Envoi…
                    </>
                  ) : (
                    "Envoyer ma demande"
                  )}
                </button>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

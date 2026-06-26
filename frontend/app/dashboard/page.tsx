"use client";

import { useEffect, useState } from "react";
import { Brain, Film, Hammer, Loader2, LockKeyhole, LogOut } from "lucide-react";

import { KnowledgeManager } from "@/components/dashboard/KnowledgeManager";
import { VideosManager } from "@/components/dashboard/VideosManager";
import { WorksManager } from "@/components/dashboard/WorksManager";
import { adminLogin, clearToken, getToken } from "@/lib/client";

export default function DashboardPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<"works" | "knowledge" | "videos">("works");

  useEffect(() => {
    setAuthed(Boolean(getToken()));
  }, []);

  const login = async () => {
    setBusy(true);
    setError("");
    const res = await adminLogin(password);
    setBusy(false);
    if (res.ok) setAuthed(true);
    else setError(res.error ?? "Échec.");
  };

  const logout = () => {
    clearToken();
    setAuthed(false);
  };

  // État initial (lecture du token)
  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-amber-glow" />
      </div>
    );
  }

  // Écran de connexion
  if (!authed) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6">
        <div className="absolute inset-0 blueprint-bg opacity-30" />
        <div className="glass relative z-10 w-full max-w-sm rounded-2xl p-8">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-terra-gradient text-ink">
            <LockKeyhole className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold">Dashboard</h1>
          <p className="mb-6 mt-1 font-mono text-xs text-concrete">
            Espace réservé à l'administrateur
          </p>

          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && login()}
            className="w-full rounded-xl border border-concrete/20 bg-ink-700 px-4 py-3 text-bone outline-none focus:border-amber-glow"
          />
          {error && (
            <p className="mt-2 font-mono text-xs text-terra-300">{error}</p>
          )}
          <button
            onClick={login}
            disabled={busy}
            className="btn-terra mt-4 w-full disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : "Se connecter"}
          </button>
          <a
            href="/"
            className="mt-4 block text-center font-mono text-xs text-concrete hover:text-amber-soft"
          >
            ← Retour au site
          </a>
        </div>
      </main>
    );
  }

  // Dashboard
  return (
    <main className="min-h-screen">
      <header className="glass sticky top-0 z-40 border-b border-concrete/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-extrabold">TERRA</span>
            <span className="font-display text-xl font-extrabold gradient-text">
              ADMIN
            </span>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-full border border-concrete/25 px-4 py-2 font-mono text-xs uppercase tracking-widest text-concrete hover:text-terra-300"
          >
            <LogOut className="h-4 w-4" />
            Quitter
          </button>
        </div>

        <div className="mx-auto flex max-w-7xl gap-1 px-6">
          {[
            { id: "works" as const, label: "Œuvres", icon: Hammer },
            { id: "videos" as const, label: "Vidéos", icon: Film },
            { id: "knowledge" as const, label: "Connaissances IA", icon: Brain },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 border-b-2 px-4 py-3 font-mono text-xs uppercase tracking-widest transition-colors ${
                tab === t.id
                  ? "border-amber-glow text-amber-soft"
                  : "border-transparent text-concrete hover:text-bone"
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {tab === "works" && <WorksManager />}
        {tab === "videos" && <VideosManager />}
        {tab === "knowledge" && <KnowledgeManager />}
      </div>
    </main>
  );
}

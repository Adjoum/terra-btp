import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-concrete/10 bg-ink-800">
      {/* Bandeau défilant */}
      <div className="overflow-hidden border-b border-concrete/10 py-6">
        <div className="flex w-max animate-marquee gap-12 whitespace-nowrap">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-12">
              {["Maçonnerie", "Lotissement", "Gros œuvre", "Finitions", "Viabilisation", "Rénovation"].map(
                (w) => (
                  <span
                    key={w + k}
                    className="font-display text-3xl font-black uppercase text-ink-600"
                  >
                    {w} <span className="text-terra-400">•</span>
                  </span>
                )
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-2xl font-extrabold text-bone">
                AKY 
              </span>
              <span className="font-display text-2xl font-extrabold gradient-text">
                Construction
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-concrete">
              {site.founder} — {site.founderRole}. {site.region}. On bâtit ce
              qui dure, du décapage à la remise des clés.
            </p>
          </div>

          <div className="font-mono text-sm text-concrete">
            <p className="mb-3 uppercase tracking-widest text-bone">Contact</p>
            <p>{site.phone}</p>
            <p>{site.email}</p>
            <p className="mt-2">{site.region}</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-concrete/10 pt-6 font-mono text-xs text-concrete md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} {site.brand}. Tous droits réservés.</p>
          <div className="flex items-center gap-4">
            <a href="/dashboard" className="transition-colors hover:text-amber-soft">
              Administration
            </a>
            <p className="annotation">— Bâti en Côte d'Ivoire 🇨🇮</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

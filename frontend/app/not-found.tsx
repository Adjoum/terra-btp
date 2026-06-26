import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div className="absolute inset-0 blueprint-bg opacity-50" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink" />

      <div className="relative z-10">
        <p className="annotation mb-6 flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-blueprint/60" />
          Erreur de chantier
          <span className="h-px w-8 bg-blueprint/60" />
        </p>

        <h1 className="font-display text-[22vw] font-black leading-none gradient-text md:text-[12rem]">
          404
        </h1>

        <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight text-bone md:text-3xl">
          Cette page n'est pas encore bâtie
        </h2>
        <p className="mx-auto mt-4 max-w-md text-bone/70">
          Le plan ne mène nulle part. Revenez sur des fondations solides.
        </p>

        <Link href="/" className="btn-terra mt-10 inline-flex" data-cursor="hover">
          Retour à l'accueil
        </Link>
      </div>
    </main>
  );
}

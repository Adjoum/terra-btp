import type { Metadata } from "next";

import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ForumClient } from "@/components/forum/ForumClient";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `Forum — ${site.brand}`,
  description: "Espace communautaire : questions de chantier, retours, astuces.",
};

export default function ForumPage() {
  return (
    <main className="relative">
      <Navbar />

      <section className="relative overflow-hidden pt-32 pb-12 md:pt-40">
        <div className="absolute inset-0 blueprint-bg opacity-25" />
        <div className="relative mx-auto max-w-3xl px-6 text-center">
          <p className="annotation mb-4 justify-center">— Espace communautaire</p>
          <h1 className="font-display text-4xl font-black uppercase md:text-6xl">
            Le <span className="gradient-text">forum</span> du bâtisseur
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-bone/70">
            Questions de chantier, retours d'expérience, astuces de métier.
            Commentez, répondez, réagissez.
          </p>
        </div>
      </section>

      <section className="pb-24">
        <ForumClient />
      </section>

      <Footer />
    </main>
  );
}

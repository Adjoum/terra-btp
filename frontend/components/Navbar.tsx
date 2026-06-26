"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { site } from "@/lib/site";

const LINKS = [
  { href: "/#services", label: "Métiers" },
  { href: "/oeuvres", label: "Réalisations" },
  { href: "/a-propos", label: "À propos" },
  { href: "/forum", label: "Forum" },
  { href: "/#contact", label: "Contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "glass py-3" : "py-5"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6">
        {/* <a href="/" className="flex items-baseline gap-2" data-cursor="hover">
          <span className="font-display text-xl font-extrabold tracking-tight text-bone">
            TERRA
          </span>
          <span className="font-display text-xl font-extrabold gradient-text">
            BTP
          </span>
        </a>  */}
        <a
          href="/"
          className="flex shrink-0 items-center"
          data-cursor="hover"
          aria-label="Accueil - Bâtiment AKY Construction"
        >
          {/* Mobile : emblème carré */}
          <Image
            src="/images/logo.png"
            alt="Bâtiment AKY Construction"
            width={512}
            height={512}
            priority
            className="h-11 w-11 object-contain md:hidden"
          />

          {/* Tablette et ordinateur : logo horizontal */}
          <Image
            src="/images/logo-wide.png"
            alt="Bâtiment AKY Construction"
            width={2172}
            height={724}
            priority
            className="hidden h-10 w-auto object-contain md:block lg:h-11"
          />
        </a>

        <ul className="hidden items-center gap-9 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                data-cursor="hover"
                className="font-mono text-xs uppercase tracking-[0.2em] text-concrete transition-colors hover:text-amber-soft"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href={`https://wa.me/${site.whatsapp}`}
          target="_blank"
          rel="noreferrer"
          data-cursor="hover"
          className="hidden rounded-full border border-amber-glow/50 px-5 py-2 font-mono text-xs uppercase tracking-[0.2em] text-amber-soft transition-colors hover:bg-amber-glow hover:text-ink md:inline-block"
        >
          Devis gratuit
        </a>

        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Menu"
          className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 md:hidden"
        >
          <span
            className={`h-0.5 w-6 bg-bone transition-transform ${
              open ? "translate-y-2 rotate-45" : ""
            }`}
          />
          <span
            className={`h-0.5 w-6 bg-bone transition-opacity ${
              open ? "opacity-0" : ""
            }`}
          />
          <span
            className={`h-0.5 w-6 bg-bone transition-transform ${
              open ? "-translate-y-2 -rotate-45" : ""
            }`}
          />
        </button>
      </nav>

      {open && (
        <div className="glass mt-3 md:hidden">
          <ul className="flex flex-col gap-1 px-6 py-4">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block py-2 font-mono text-sm uppercase tracking-widest text-concrete"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
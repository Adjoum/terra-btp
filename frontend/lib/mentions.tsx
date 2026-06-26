import React from "react";

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Met en évidence les mentions @ dans un texte.
 * Les noms connus (avec espaces éventuels) sont reconnus en priorité ;
 * sinon, on surligne tout @motSimple.
 */
export function renderWithMentions(
  text: string,
  names: string[] = []
): React.ReactNode[] {
  const known = Array.from(new Set(names.filter(Boolean)))
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp);
  const alt = known.length ? known.join("|") + "|" : "";
  const re = new RegExp("@(" + alt + "[\\p{L}0-9_]+)", "gu");

  const nodes: React.ReactNode[] = [];
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    nodes.push(
      <span
        key={key++}
        className="rounded bg-amber-glow/15 px-1 font-semibold text-amber-soft"
      >
        {m[0]}
      </span>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}
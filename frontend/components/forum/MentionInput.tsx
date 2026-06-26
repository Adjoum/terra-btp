"use client";

import { useEffect, useRef, useState } from "react";

export function MentionInput({
  value,
  onChange,
  names,
  placeholder,
  className = "",
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  names: string[];
  placeholder?: string;
  className?: string;
  rows?: number;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const pendingCaret = useRef<number | null>(null);

  const suggestions = open
    ? Array.from(new Set(names.filter(Boolean)))
        .filter((n) => n.toLowerCase().startsWith(query.toLowerCase()))
        .slice(0, 6)
    : [];

  useEffect(() => {
    if (pendingCaret.current != null && ref.current) {
      ref.current.selectionStart = ref.current.selectionEnd = pendingCaret.current;
      pendingCaret.current = null;
    }
  });

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const v = e.target.value;
    onChange(v);
    const caret = e.target.selectionStart ?? v.length;
    const before = v.slice(0, caret);
    const match = before.match(new RegExp("@([\\p{L}0-9_]*)$", "u"));
    if (match) {
      setQuery(match[1]);
      setActive(0);
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  const pick = (name: string) => {
    const el = ref.current;
    const caret = el?.selectionStart ?? value.length;
    const before = value
      .slice(0, caret)
      .replace(new RegExp("@([\\p{L}0-9_]*)$", "u"), `@${name} `);
    const after = value.slice(caret);
    const next = before + after;
    pendingCaret.current = before.length;
    onChange(next);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      pick(suggestions[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="relative">
      <textarea
        ref={ref}
        value={value}
        onChange={handleChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        rows={rows}
        className={className}
      />
      {open && suggestions.length > 0 && (
        <ul className="absolute left-0 top-full z-30 mt-1 w-56 overflow-hidden rounded-xl border border-concrete/20 bg-ink-700 shadow-2xl">
          {suggestions.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(s);
                }}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${
                  i === active ? "bg-terra-gradient text-ink" : "text-bone"
                }`}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink/40 text-xs font-bold">
                  {s.charAt(0).toUpperCase()}
                </span>
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
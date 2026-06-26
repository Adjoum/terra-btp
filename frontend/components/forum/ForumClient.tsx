"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, MessageCircle, Send } from "lucide-react";

import { createPost, listPosts, reactToPost } from "@/lib/client";
import { renderWithMentions } from "@/lib/mentions";
import type { ForumPost } from "@/lib/types";

import { CommentTree } from "./CommentTree";
import { EmojiReactions } from "./EmojiReactions";
import { MentionInput } from "./MentionInput";

function timeAgo(iso: string): string {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "à l'instant";
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  return `il y a ${Math.floor(s / 86400)} j`;
}

export function ForumClient() {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [openComments, setOpenComments] = useState<Set<number>>(new Set());

  const load = async () => {
    setLoading(true);
    setPosts(await listPosts());
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const names = useMemo(
    () => Array.from(new Set(posts.map((p) => p.author_name))),
    [posts]
  );

  const publish = async () => {
    if (!content.trim()) return;
    setBusy(true);
    const ok = await createPost(author.trim() || "Anonyme", content.trim());
    setBusy(false);
    if (ok) {
      setContent("");
      load();
    }
  };

  const toggleComments = (id: number) =>
    setOpenComments((s) => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6">
      {/* Composer */}
      <div className="glass rounded-2xl p-4 sm:p-6">
        <h2 className="mb-4 font-display text-lg font-bold">
          Lancer une discussion
        </h2>
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Votre nom (optionnel)"
          className="mb-3 w-full rounded-xl border border-concrete/20 bg-ink-700 px-4 py-3 text-bone outline-none focus:border-amber-glow"
        />
        <MentionInput
          value={content}
          onChange={setContent}
          names={names}
          placeholder="Une question, un retour d'expérience…  (tapez @ pour mentionner)"
          rows={4}
          className="min-h-28 w-full resize-none rounded-xl border border-concrete/20 bg-ink-700 px-4 py-3 text-bone outline-none focus:border-amber-glow"
        />
        <button
          onClick={publish}
          disabled={busy}
          className="btn-terra mt-3 disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Send className="h-5 w-5" />
          )}
          Publier
        </button>
      </div>

      {/* Fil */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-amber-glow" />
        </div>
      ) : posts.length === 0 ? (
        <p className="py-16 text-center text-concrete">
          Aucune publication. Ouvrez le bal !
        </p>
      ) : (
        <div className="mt-8 space-y-5">
          {posts.map((p) => (
            <article key={p.id} className="glass rounded-2xl p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-terra-gradient font-bold text-ink">
                  {p.author_name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-display font-bold text-bone">
                    {p.author_name}
                  </p>
                  <p className="font-mono text-[11px] text-concrete">
                    {timeAgo(p.created_at)}
                  </p>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-wrap break-words leading-relaxed text-bone/90">
                {renderWithMentions(p.content, names)}
              </p>

              <div className="mt-4">
                <EmojiReactions
                  initial={p.reactions}
                  onReact={(e) => reactToPost(p.id, e)}
                />
              </div>

              <button
                onClick={() => toggleComments(p.id)}
                className="mt-4 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-concrete hover:text-amber-soft"
              >
                <MessageCircle className="h-4 w-4" />
                {p.comment_count} commentaire(s)
              </button>

              {openComments.has(p.id) && (
                <CommentTree postId={p.id} postAuthor={p.author_name} />
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
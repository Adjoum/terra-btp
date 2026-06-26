"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  CornerDownRight,
  Loader2,
  MessageSquare,
} from "lucide-react";

import { createComment, listComments, reactToComment } from "@/lib/client";
import { renderWithMentions } from "@/lib/mentions";
import type { ForumComment } from "@/lib/types";

import { EmojiReactions } from "./EmojiReactions";
import { MentionInput } from "./MentionInput";

function timeAgo(iso: string): string {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "à l'instant";
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  return `il y a ${Math.floor(s / 86400)} j`;
}

const MAX_INDENT = 5; // au-delà, on n'indente plus (anti-débordement mobile)

interface NodeProps {
  comment: ForumComment;
  childrenMap: Map<number | null, ForumComment[]>;
  postId: number;
  depth: number;
  names: string[];
  onPosted: () => void;
}

function CommentNode({
  comment,
  childrenMap,
  postId,
  depth,
  names,
  onPosted,
}: NodeProps) {
  const [replying, setReplying] = useState(false);
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const replies = childrenMap.get(comment.id) ?? [];

  const submit = async () => {
    if (!content.trim()) return;
    setBusy(true);
    const ok = await createComment(postId, {
      author_name: author.trim() || "Anonyme",
      content: content.trim(),
      parent_id: comment.id,
    });
    setBusy(false);
    if (ok) {
      setContent("");
      setAuthor("");
      setReplying(false);
      onPosted();
    }
  };

  const indented = depth > 0 && depth <= MAX_INDENT;

  return (
    <div>
      <div className="py-2.5">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-terra-gradient text-xs font-bold text-ink">
            {comment.author_name.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-semibold text-bone">
                {comment.author_name}
              </span>
              <span className="font-mono text-[11px] text-concrete">
                {timeAgo(comment.created_at)}
              </span>
            </div>

            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-bone/85">
              {renderWithMentions(comment.content, names)}
            </p>

            <div className="mt-2">
              <EmojiReactions
                initial={comment.reactions}
                onReact={(e) => reactToComment(comment.id, e)}
              />
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
              <button
                onClick={() => setReplying((r) => !r)}
                className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-widest text-concrete hover:text-amber-soft"
              >
                <CornerDownRight className="h-3 w-3" />
                Répondre
              </button>

              {replies.length > 0 && (
                <button
                  onClick={() => setCollapsed((c) => !c)}
                  className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-widest text-concrete hover:text-bone"
                >
                  {collapsed ? (
                    <ChevronRight className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                  {replies.length} réponse{replies.length > 1 ? "s" : ""}
                </button>
              )}
            </div>

            {replying && (
              <div className="mt-3 space-y-2">
                <input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Votre nom (optionnel)"
                  className="w-full rounded-lg border border-concrete/20 bg-ink-700 px-3 py-2 text-sm outline-none focus:border-amber-glow"
                />
                <MentionInput
                  value={content}
                  onChange={setContent}
                  names={names}
                  placeholder="Votre réponse…  (tapez @ pour mentionner)"
                  rows={2}
                  className="min-h-16 w-full resize-none rounded-lg border border-concrete/20 bg-ink-700 px-3 py-2 text-sm outline-none focus:border-amber-glow"
                />
                <div className="flex gap-2">
                  <button
                    onClick={submit}
                    disabled={busy}
                    className="btn-terra !px-4 !py-2 !text-sm disabled:opacity-50"
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Envoyer"
                    )}
                  </button>
                  <button
                    onClick={() => setReplying(false)}
                    className="btn-ghost !px-4 !py-2 !text-sm"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Réponses récursives */}
      {replies.length > 0 && !collapsed && (
        <div
          className={
            indented
              ? "ml-3.5 border-l border-concrete/15 pl-2 sm:ml-5 sm:pl-3"
              : "border-l border-concrete/10 pl-2"
          }
        >
          {replies.map((child) => (
            <CommentNode
              key={child.id}
              comment={child}
              childrenMap={childrenMap}
              postId={postId}
              depth={depth + 1}
              names={names}
              onPosted={onPosted}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function CommentTree({
  postId,
  postAuthor,
}: {
  postId: number;
  postAuthor?: string;
}) {
  const [comments, setComments] = useState<ForumComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setComments(await listComments(postId));
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  const childrenMap = useMemo(() => {
    const map = new Map<number | null, ForumComment[]>();
    for (const c of comments) {
      const key = c.parent_id;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(c);
    }
    return map;
  }, [comments]);

  const names = useMemo(() => {
    const set = new Set<string>();
    if (postAuthor) set.add(postAuthor);
    comments.forEach((c) => set.add(c.author_name));
    return Array.from(set);
  }, [comments, postAuthor]);

  const roots = childrenMap.get(null) ?? [];

  const submitRoot = async () => {
    if (!content.trim()) return;
    setBusy(true);
    const ok = await createComment(postId, {
      author_name: author.trim() || "Anonyme",
      content: content.trim(),
      parent_id: null,
    });
    setBusy(false);
    if (ok) {
      setContent("");
      setAuthor("");
      load();
    }
  };

  return (
    <div className="mt-4 border-t border-concrete/10 pt-4">
      <div className="mb-4 space-y-2">
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Votre nom (optionnel)"
          className="w-full rounded-lg border border-concrete/20 bg-ink-700 px-3 py-2 text-sm outline-none focus:border-amber-glow"
        />
        <MentionInput
          value={content}
          onChange={setContent}
          names={names}
          placeholder="Ajouter un commentaire…  (tapez @ pour mentionner)"
          rows={2}
          className="min-h-16 w-full resize-none rounded-lg border border-concrete/20 bg-ink-700 px-3 py-2 text-sm outline-none focus:border-amber-glow"
        />
        <button
          onClick={submitRoot}
          disabled={busy}
          className="btn-terra !px-5 !py-2 !text-sm disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Commenter"}
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-amber-glow" />
        </div>
      ) : roots.length === 0 ? (
        <p className="flex items-center gap-2 py-2 font-mono text-xs text-concrete">
          <MessageSquare className="h-4 w-4" />
          Soyez le premier à commenter.
        </p>
      ) : (
        roots.map((c) => (
          <CommentNode
            key={c.id}
            comment={c}
            childrenMap={childrenMap}
            postId={postId}
            depth={0}
            names={names}
            onPosted={load}
          />
        ))
      )}
    </div>
  );
}
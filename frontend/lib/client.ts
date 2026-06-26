import type { ChatMessage } from "./types";
import type { VideoItem } from "./types";

export const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ----------------------- Assistant IA -----------------------
export async function chatWithAssistant(input: {
  message: string;
  image?: string | null;
  history: { role: string; content: string }[];
}): Promise<{ ok: boolean; reply?: string; used_context?: boolean; error?: string }> {
  try {
    const res = await fetch(`${API}/api/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      return { ok: false, error: data?.detail ?? "Assistant indisponible." };
    }
    const data = await res.json();
    return { ok: true, reply: data.reply, used_context: data.used_context };
  } catch {
    return { ok: false, error: "Serveur injoignable." };
  }
}

// Convertit un fichier image en data URL base64
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Lecture impossible"));
    reader.readAsDataURL(file);
  });
}

export type { ChatMessage };

// ============================ AUTH ADMIN ============================
const TOKEN_KEY = "7JeN5_jkVwHDXyPaMot33Ko-I6c6kfPva8F8jRb-01aBdj49vzaQ3I_UutBgxVe8"; //"terra_admin_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(t: string) {
  localStorage.setItem(TOKEN_KEY, t);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function adminLogin(
  password: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) return { ok: false, error: "Mot de passe incorrect." };
    const data = await res.json();
    setToken(data.token);
    return { ok: true };
  } catch {
    return { ok: false, error: "Serveur injoignable." };
  }
}

function authHeaders(): Record<string, string> {
  const t = getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

// ============================ WORKS ============================
import type { ForumComment, ForumPost, Knowledge, Work } from "./types";

export async function listWorks(): Promise<Work[]> {
  try {
    const res = await fetch(`${API}/api/works`, { cache: "no-store" });
    return res.ok ? await res.json() : [];
  } catch {
    return [];
  }
}

export async function uploadImages(
  files: File[]
): Promise<{ ok: boolean; urls?: string[]; error?: string }> {
  try {
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    const res = await fetch(`${API}/api/admin/uploads`, {
      method: "POST",
      headers: authHeaders(),
      body: fd,
    });
    if (!res.ok) {
      const d = await res.json().catch(() => null);
      return { ok: false, error: d?.detail ?? "Upload impossible." };
    }
    const data = await res.json();
    return { ok: true, urls: data.urls };
  } catch {
    return { ok: false, error: "Serveur injoignable." };
  }
}

export async function createWork(payload: Partial<Work>) {
  const res = await fetch(`${API}/api/admin/works`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(payload),
  });
  return res.ok ? ((await res.json()) as Work) : null;
}

export async function updateWork(id: number, payload: Partial<Work>) {
  const res = await fetch(`${API}/api/admin/works/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(payload),
  });
  return res.ok ? ((await res.json()) as Work) : null;
}

export async function deleteWork(id: number): Promise<boolean> {
  const res = await fetch(`${API}/api/admin/works/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return res.ok;
}

// ============================ KNOWLEDGE (RAG) ============================
export async function listKnowledge(): Promise<Knowledge[]> {
  const res = await fetch(`${API}/api/admin/knowledge`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  return res.ok ? await res.json() : [];
}

export async function addKnowledgeText(
  title: string,
  text: string
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`${API}/api/admin/knowledge/text`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ title, text }),
  });
  if (!res.ok) {
    const d = await res.json().catch(() => null);
    return { ok: false, error: d?.detail ?? "Échec de l'ajout." };
  }
  return { ok: true };
}

export async function addKnowledgeFile(
  title: string,
  file: File
): Promise<{ ok: boolean; error?: string }> {
  const fd = new FormData();
  fd.append("title", title);
  fd.append("file", file);
  const res = await fetch(`${API}/api/admin/knowledge/file`, {
    method: "POST",
    headers: authHeaders(),
    body: fd,
  });
  if (!res.ok) {
    const d = await res.json().catch(() => null);
    return { ok: false, error: d?.detail ?? "Échec de l'import." };
  }
  return { ok: true };
}

export async function deleteKnowledge(id: number): Promise<boolean> {
  const res = await fetch(`${API}/api/admin/knowledge/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return res.ok;
}

// ============================ FORUM ============================
export async function listPosts(): Promise<ForumPost[]> {
  try {
    const res = await fetch(`${API}/api/forum/posts`, { cache: "no-store" });
    return res.ok ? await res.json() : [];
  } catch {
    return [];
  }
}

export async function createPost(author_name: string, content: string) {
  const res = await fetch(`${API}/api/forum/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ author_name, content }),
  });
  return res.ok ? ((await res.json()) as ForumPost) : null;
}

export async function listComments(postId: number): Promise<ForumComment[]> {
  const res = await fetch(`${API}/api/forum/posts/${postId}/comments`, {
    cache: "no-store",
  });
  return res.ok ? await res.json() : [];
}

export async function createComment(
  postId: number,
  body: { author_name: string; content: string; parent_id?: number | null }
) {
  const res = await fetch(`${API}/api/forum/posts/${postId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.ok ? ((await res.json()) as ForumComment) : null;
}

export async function reactToPost(postId: number, emoji: string) {
  await fetch(`${API}/api/forum/posts/${postId}/reactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ emoji }),
  });
}

export async function reactToComment(commentId: number, emoji: string) {
  await fetch(`${API}/api/forum/comments/${commentId}/react`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ emoji }),
  });
}

// ============================ WORK DETAIL ============================
export async function getWork(id: number): Promise<Work | null> {
  try {
    const res = await fetch(`${API}/api/works/${id}`, { cache: "no-store" });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// ============================ VIDEOS ============================

export async function listVideos(): Promise<VideoItem[]> {
  try {
    const res = await fetch(`${API}/api/videos`, { cache: "no-store" });
    return res.ok ? await res.json() : [];
  } catch {
    return [];
  }
}

export async function adminListVideos(): Promise<VideoItem[]> {
  const res = await fetch(`${API}/api/admin/videos`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  return res.ok ? await res.json() : [];
}

export async function uploadVideo(
  title: string,
  description: string,
  file: File
): Promise<{ ok: boolean; estimated?: number; error?: string }> {
  try {
    const fd = new FormData();
    fd.append("title", title);
    fd.append("description", description);
    fd.append("file", file);
    const res = await fetch(`${API}/api/admin/videos`, {
      method: "POST",
      headers: authHeaders(),
      body: fd,
    });
    if (!res.ok) {
      const d = await res.json().catch(() => null);
      return { ok: false, error: d?.detail ?? "Upload impossible." };
    }
    const data = await res.json();
    return { ok: true, estimated: data.estimated_seconds };
  } catch {
    return { ok: false, error: "Serveur injoignable." };
  }
}

export async function deleteVideo(id: number): Promise<boolean> {
  const res = await fetch(`${API}/api/admin/videos/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return res.ok;
}

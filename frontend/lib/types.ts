export interface Service {
  id: number;
  slug: string;
  title: string;
  summary: string;
  icon: string;
  order: number;
}

export interface Project {
  id: number;
  title: string;
  category: string;
  location: string;
  year: number;
  surface: string;
  image_url: string;
  description: string;
  order: number;
}

export interface Testimonial {
  id: number;
  author: string;
  role: string;
  quote: string;
  rating: number;
}

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  project_type?: string;
  message: string;
}

export interface Work {
  id: number;
  title: string;
  category: string;
  location: string;
  year: number;
  surface: string;
  description: string;
  images: string[];
  order: number;
  created_at: string;
}

export interface ForumPost {
  id: number;
  author_name: string;
  content: string;
  created_at: string;
  comment_count: number;
  reactions: Record<string, number>;
}

export interface ForumComment {
  id: number;
  post_id: number;
  parent_id: number | null;
  author_name: string;
  content: string;
  created_at: string;
  reactions: Record<string, number>;
}

export interface Knowledge {
  id: number;
  title: string;
  source_type: string;
  char_count: number;
  created_at: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  image?: string;
}

export interface VideoItem {
  id: number;
  title: string;
  description: string;
  status: "processing" | "ready" | "failed";
  url: string;
  duration: number;
  original_size: number;
  compressed_size: number;
  created_at: string;
}

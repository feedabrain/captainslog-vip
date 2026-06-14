export interface JournalEntry {
  id: string;
  user_id: string;
  encrypted_title: string | null;
  encrypted_body: string;
  encrypted_summary: string | null;
  encrypted_tags: string | null;
  encrypted_theme_data: string | null;
  iv: string;
  salt: string;
  created_at: string;
  updated_at: string;
}

export interface DecryptedEntry {
  id: string;
  title: string;
  body: DecryptedBody;
  summary?: string;
  tags?: string[];
  themeData?: ThemeData;
  created_at: string;
  updated_at: string;
}

export interface DecryptedBody {
  what_happened?: string;
  what_felt?: string;
  what_learned?: string;
  needs_attention?: string;
  choosing_next?: string;
  prayer_intention?: string;
  raw_dictation?: string;
}

export interface ThemeData {
  themes?: string[];
  decisions?: string[];
  action_items?: string[];
  emotional_patterns?: string[];
  recurring_themes?: string[];
}

export interface UserMemory {
  id: string;
  user_id: string;
  encrypted_memory_blob: string;
  encrypted_memory_summary: string | null;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface DecryptedMemory {
  projects?: string[];
  people?: string[];
  health?: string[];
  business?: string[];
  writing?: string[];
  spiritual?: string[];
  decisions?: string[];
  patterns?: string[];
  open_loops?: string[];
  goals?: string[];
  raw?: string;
}

export interface AISession {
  id: string;
  user_id: string;
  encrypted_input_snapshot: string | null;
  encrypted_output_snapshot: string | null;
  provider: string | null;
  model: string | null;
  created_at: string;
}

export type AIReflectionMode =
  | "summarize"
  | "organize_themes"
  | "extract_decisions"
  | "extract_actions"
  | "emotional_patterns"
  | "second_person"
  | "recurring_themes"
  | "memory_map";

export interface AIReflectionRequest {
  content: string;
  mode: AIReflectionMode;
}

export interface AIReflectionResponse {
  result: string;
  mode: AIReflectionMode;
}

export interface Profile {
  id: string;
  email: string | null;
  created_at: string;
}

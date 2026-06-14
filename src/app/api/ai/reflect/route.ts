import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { createClient } from "@/lib/supabase/server";
import type { AIReflectionMode, AIReflectionRequest } from "@/types";

function getOpenAI(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY not configured");
  return new OpenAI({ apiKey });
}

const RATE_LIMIT = new Map<string, { count: number; reset: number }>();
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = RATE_LIMIT.get(userId);
  if (!entry || now > entry.reset) {
    RATE_LIMIT.set(userId, { count: 1, reset: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) return false;
  entry.count++;
  return true;
}

function buildPrompt(content: string, mode: AIReflectionMode): string {
  const base = `You are a thoughtful, compassionate journal reflection assistant. Write in second person ("You noticed...", "You were...", "You recognized..."). Be insightful and honest but warm. Do not add disclaimers or preambles.\n\nJournal entry:\n${content}\n\n`;

  const instructions: Record<AIReflectionMode, string> = {
    summarize: "Write a concise, reflective summary of this journal entry.",
    organize_themes: "Identify and organize the main themes in this journal entry as a brief structured list.",
    extract_decisions: "Extract all decisions made or implied in this entry. List them clearly.",
    extract_actions: "Extract all action items, commitments, or next steps mentioned. List them clearly.",
    emotional_patterns: "Reflect back the emotional patterns and feelings expressed in this entry.",
    second_person: "Write a second-person narrative summary of this entry as if speaking directly to the author. Use 'You...' phrasing throughout.",
    recurring_themes: "Identify any recurring themes, patterns, or threads in this entry that might connect to larger life patterns.",
    memory_map: "Organize the key information from this entry into categories: Projects, People, Health, Goals, Decisions, Open Loops.",
  };

  return base + instructions[mode];
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!checkRateLimit(user.id)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Try again later." },
      { status: 429 }
    );
  }

  let body: AIReflectionRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { content, mode } = body;

  if (!content || typeof content !== "string" || content.length > 20000) {
    return NextResponse.json({ error: "Invalid content" }, { status: 400 });
  }

  const validModes: AIReflectionMode[] = [
    "summarize", "organize_themes", "extract_decisions", "extract_actions",
    "emotional_patterns", "second_person", "recurring_themes", "memory_map",
  ];
  if (!validModes.includes(mode)) {
    return NextResponse.json({ error: "Invalid mode" }, { status: 400 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "AI not configured. Add OPENAI_API_KEY to environment variables." },
      { status: 503 }
    );
  }

  try {
    const openai = getOpenAI();
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: buildPrompt(content, mode) }],
      max_tokens: 800,
      temperature: 0.7,
    });

    const result = response.choices[0]?.message?.content ?? "";

    return NextResponse.json({ result, mode });
  } catch (err) {
    const message = err instanceof Error ? err.message : "AI request failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("user_memory")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ memory: data });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { encrypted_memory_blob, encrypted_memory_summary } = body;

  if (!encrypted_memory_blob) {
    return NextResponse.json({ error: "Missing memory blob" }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from("user_memory")
    .select("id, version")
    .eq("user_id", user.id)
    .maybeSingle();

  let result;
  if (existing) {
    result = await supabase
      .from("user_memory")
      .update({
        encrypted_memory_blob,
        encrypted_memory_summary: encrypted_memory_summary ?? null,
        version: (existing.version ?? 1) + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id)
      .select()
      .single();
  } else {
    result = await supabase
      .from("user_memory")
      .insert({
        user_id: user.id,
        encrypted_memory_blob,
        encrypted_memory_summary: encrypted_memory_summary ?? null,
      })
      .select()
      .single();
  }

  if (result.error) {
    return NextResponse.json({ error: result.error.message }, { status: 500 });
  }

  return NextResponse.json({ memory: result.data });
}

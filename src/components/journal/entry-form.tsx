"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useKey } from "@/lib/key-context";
import { encryptJson, encryptText, generateIV, generateSalt } from "@/lib/crypto";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Save } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const hasSpeechRecognition =
  typeof window !== "undefined" &&
  !!(window.SpeechRecognition ?? (window as Window & { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition);

export function EntryForm() {
  const router = useRouter();
  const { cryptoKey, salt } = useKey();
  const [logTitle, setLogTitle] = useState("Captain's Log");
  const [logDate, setLogDate] = useState(format(new Date(), "EEEE, MMMM d, yyyy"));
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [listening, setListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const committedRef = useRef("");

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    committedRef.current = content;
    setListening(false);
  }, [content]);

  const startListening = useCallback(async () => {
    const SR =
      window.SpeechRecognition ??
      (window as Window & { webkitSpeechRecognition?: typeof SpeechRecognition }).webkitSpeechRecognition;
    if (!SR) return;

    // Force the browser permission prompt before starting recognition
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
    } catch (err) {
      const name = err instanceof DOMException ? `${err.name}: ${err.message}` : String(err);
      console.error("Microphone error:", err);
      toast.error(`Mic error — ${name}`);
      return;
    }

    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    const base = committedRef.current;

    recognition.onresult = (event) => {
      let finalChunk = "";
      let interimChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalChunk += t;
        else interimChunk += t;
      }
      if (finalChunk) committedRef.current = base + finalChunk;
      setContent(committedRef.current + interimChunk);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error !== "aborted") toast.error(`Voice error: ${event.error}`);
      setListening(false);
    };

    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    committedRef.current = content;
    recognition.start();
    setListening(true);
  }, [content]);

  function toggleDictation() {
    if (listening) stopListening();
    else startListening();
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (listening) stopListening();
    if (!cryptoKey) { toast.error("Your journal is locked."); return; }
    if (!content.trim()) { toast.error("Write something before saving."); return; }

    const entrySalt = salt || generateSalt();
    const iv = generateIV();
    const title = `${logTitle} — ${logDate}`;

    setSaving(true);
    try {
      const [encBody, encTitle] = await Promise.all([
        encryptJson({ raw_dictation: content }, cryptoKey, iv),
        encryptText(title, cryptoKey, iv),
      ]);

      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("journal_entries")
        .insert({
          user_id: user.id,
          encrypted_body: encBody.ciphertext,
          encrypted_title: encTitle.ciphertext,
          encrypted_tags: null,
          iv: encBody.iv,
          salt: entrySalt,
        })
        .select("id")
        .single();

      if (error) throw error;
      toast.success("Entry saved and encrypted.");
      router.push(`/log/${data.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save entry.");
    } finally {
      setSaving(false);
    }
  }

  if (!cryptoKey) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        Journal locked. Enter your passphrase to write.
      </div>
    );
  }

  const inputStyle: React.CSSProperties = {
    fontFamily: "var(--font-handwriting)",
    lineHeight: "2rem",
    background: "transparent",
    border: "none",
    outline: "none",
    width: "100%",
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-0">
      {/* Journal page */}
      <div
        className="relative rounded-lg border border-border/20 bg-card/60 px-10 pt-8 pb-6 min-h-[70vh]"
        style={{
          backgroundImage: `repeating-linear-gradient(
            transparent,
            transparent calc(2rem - 1px),
            oklch(0.72 0.14 85 / 0.05) calc(2rem - 1px),
            oklch(0.72 0.14 85 / 0.05) 2rem
          )`,
          backgroundPositionY: "7rem",
        }}
      >
        {/* Editable header */}
        <input
          value={logTitle}
          onChange={(e) => setLogTitle(e.target.value)}
          style={{ ...inputStyle, fontSize: "1.25rem", color: "oklch(0.93 0.02 85 / 0.8)" }}
          spellCheck={false}
        />
        <input
          value={logDate}
          onChange={(e) => setLogDate(e.target.value)}
          style={{ ...inputStyle, fontSize: "1.1rem", color: "oklch(0.72 0.14 85 / 0.6)" }}
          spellCheck={false}
        />

        <div className="border-t border-primary/10 mb-0" />

        {/* Writing area */}
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Begin your log…"
          className="w-full bg-transparent resize-none outline-none text-foreground/90 placeholder:text-muted-foreground/25 leading-8 min-h-[56vh] pt-2"
          style={{
            fontFamily: "var(--font-handwriting)",
            fontSize: "1.25rem",
            lineHeight: "2rem",
          }}
        />

        {/* Recording pulse */}
        {listening && (
          <div className="absolute top-4 right-4 flex items-center gap-2 text-xs text-red-400 select-none">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
            </span>
            Listening…
          </div>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between pt-4">
        {hasSpeechRecognition ? (
          <Button
            type="button"
            variant={listening ? "destructive" : "outline"}
            size="sm"
            onClick={toggleDictation}
            className="gap-2"
          >
            {listening ? (
              <><MicOff className="w-3.5 h-3.5" />Stop dictation</>
            ) : (
              <><Mic className="w-3.5 h-3.5" />Dictate</>
            )}
          </Button>
        ) : (
          <p className="text-xs text-muted-foreground/40">
            Voice dictation available in Chrome &amp; Safari
          </p>
        )}

        <div className="flex gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={saving || !content.trim()}
            className="gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? "Encrypting…" : "Save Entry"}
          </Button>
        </div>
      </div>
    </form>
  );
}

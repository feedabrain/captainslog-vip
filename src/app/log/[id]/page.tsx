"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useKey } from "@/lib/key-context";
import { decryptJson, decryptText, encryptJson, encryptText } from "@/lib/crypto";
import { createClient } from "@/lib/supabase/client";
import { AppLayout } from "@/components/layout/app-layout";
import { PassphraseGate } from "@/components/auth/passphrase-gate";
import { AIReflectionPanel } from "@/components/ai/ai-reflection-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { ArrowLeft, Pencil, Save, Trash2, X } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import type { DecryptedBody, JournalEntry } from "@/types";
import { Textarea } from "@/components/ui/textarea";

const FIELD_LABELS: Record<keyof DecryptedBody, string> = {
  what_happened: "What happened",
  what_felt: "What you felt",
  what_learned: "What you learned",
  needs_attention: "What needs attention",
  choosing_next: "What you are choosing next",
  prayer_intention: "Prayer / Intention / Invocation",
  raw_dictation: "Raw dictation",
};

export default function EntryPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { cryptoKey, isKeySet } = useKey();
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState<DecryptedBody>({});
  const [tags, setTags] = useState<string[]>([]);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [salt, setSalt] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("journal_entries")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          router.push("/dashboard");
          return;
        }
        setEntry(data);
        setSalt(data.salt);
        setLoading(false);
      });
  }, [id, router]);

  useEffect(() => {
    if (!entry || !cryptoKey) return;
    const decrypt = async () => {
      try {
        const [t, b] = await Promise.all([
          entry.encrypted_title
            ? decryptText(entry.encrypted_title, cryptoKey, entry.iv)
            : Promise.resolve(""),
          decryptJson<DecryptedBody>(entry.encrypted_body, cryptoKey, entry.iv),
        ]);
        setTitle(t);
        setBody(b);

        if (entry.encrypted_tags) {
          const t2 = await decryptJson<string[]>(entry.encrypted_tags, cryptoKey, entry.iv);
          setTags(t2);
        }
        if (entry.encrypted_summary) {
          const s = await decryptText(entry.encrypted_summary, cryptoKey, entry.iv);
          setSummary(s);
        }
      } catch {
        toast.error("Failed to decrypt entry.");
      }
    };
    decrypt();
  }, [entry, cryptoKey]);

  async function handleSave() {
    if (!entry || !cryptoKey) return;
    setSaving(true);
    try {
      const [encBody, encTitle] = await Promise.all([
        encryptJson(body, cryptoKey, entry.iv),
        encryptText(title, cryptoKey, entry.iv),
      ]);

      const supabase = createClient();
      const { error } = await supabase
        .from("journal_entries")
        .update({
          encrypted_body: encBody.ciphertext,
          encrypted_title: encTitle.ciphertext,
          updated_at: new Date().toISOString(),
        })
        .eq("id", entry.id);

      if (error) throw error;
      toast.success("Entry updated.");
      setEditing(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveSummary(result: string) {
    if (!entry || !cryptoKey) return;
    try {
      const enc = await encryptText(result, cryptoKey, entry.iv);
      const supabase = createClient();
      await supabase
        .from("journal_entries")
        .update({ encrypted_summary: enc.ciphertext })
        .eq("id", entry.id);
      setSummary(result);
    } catch {
      // Silent — user has the result in view
    }
  }

  async function handleDelete() {
    if (!entry) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("journal_entries")
      .delete()
      .eq("id", entry.id);
    if (error) {
      toast.error("Failed to delete entry.");
      return;
    }
    toast.success("Entry deleted.");
    router.push("/dashboard");
  }

  const plaintextForAI = Object.entries(body)
    .filter(([, v]) => v && (v as string).trim())
    .map(([k, v]) => `${FIELD_LABELS[k as keyof DecryptedBody]}:\n${v}`)
    .join("\n\n");

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
          Loading entry...
        </div>
      </AppLayout>
    );
  }

  if (!isKeySet) {
    return (
      <AppLayout>
        <PassphraseGate salt={salt} mode="unlock" />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
              <ArrowLeft className="w-3.5 h-3.5" />
              Log
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            {editing ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditing(false)}
                >
                  <X className="w-3.5 h-3.5" />
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={saving}
                  className="gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? "Saving..." : "Save"}
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditing(true)}
                  className="gap-1.5"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowDelete(true)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="space-y-2">
          {editing ? (
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-2xl font-semibold bg-transparent border-b border-border focus:outline-none focus:border-primary w-full pb-1"
            />
          ) : (
            <h1 className="text-2xl font-semibold">{title || "Untitled Entry"}</h1>
          )}
          {entry && (
            <p className="text-xs text-muted-foreground">
              {format(new Date(entry.created_at), "EEEE, MMMM d, yyyy · h:mm a")}
            </p>
          )}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs py-0">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <Separator />

        {/* Body fields */}
        <div className="space-y-6">
          {(Object.keys(FIELD_LABELS) as (keyof DecryptedBody)[]).map((key) => {
            const value = body[key];
            if (!editing && !value) return null;
            return (
              <div key={key} className="space-y-1.5">
                <h3 className="text-xs font-medium text-primary/70 uppercase tracking-wider">
                  {FIELD_LABELS[key]}
                </h3>
                {editing ? (
                  <Textarea
                    value={value ?? ""}
                    onChange={(e) =>
                      setBody((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    className="min-h-[80px] resize-y"
                  />
                ) : (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
                    {value}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {summary && !editing && (
          <>
            <Separator />
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-primary">
                  AI Reflection
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {summary}
                </p>
              </CardContent>
            </Card>
          </>
        )}

        {!editing && (
          <>
            <Separator />
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground">
                Reflect with AI
              </h3>
              <AIReflectionPanel
                plaintext={plaintextForAI}
                onResult={handleSaveSummary}
              />
            </div>
          </>
        )}
      </div>

      <Dialog open={showDelete} onOpenChange={setShowDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Entry</DialogTitle>
            <DialogDescription>
              This will permanently delete this journal entry. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowDelete(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete Entry
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

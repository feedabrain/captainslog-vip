"use client";

import { useState } from "react";
import { useKey } from "@/lib/key-context";
import { decryptJson, decryptText } from "@/lib/crypto";
import { createClient } from "@/lib/supabase/client";
import { AppLayout } from "@/components/layout/app-layout";
import { PassphraseGate } from "@/components/auth/passphrase-gate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Download, Lock, Shield, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import type { DecryptedBody, JournalEntry } from "@/types";
import { format } from "date-fns";

export default function ExportPage() {
  const { cryptoKey, salt, isKeySet } = useKey();
  const [exporting, setExporting] = useState(false);

  async function exportEncrypted() {
    setExporting(true);
    try {
      const supabase = createClient();
      const { data: entries, error } = await supabase
        .from("journal_entries")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const { data: memory } = await supabase
        .from("user_memory")
        .select("*")
        .maybeSingle();

      const exportData = {
        export_type: "encrypted",
        exported_at: new Date().toISOString(),
        version: 1,
        note: "This export contains encrypted data. You need your passphrase to decrypt it.",
        entries: entries ?? [],
        memory: memory ?? null,
      };

      download(JSON.stringify(exportData, null, 2), "captainslog-encrypted-backup.json");
      toast.success("Encrypted backup downloaded.");
    } catch {
      toast.error("Export failed.");
    } finally {
      setExporting(false);
    }
  }

  async function exportDecrypted() {
    if (!cryptoKey) {
      toast.error("Journal locked.");
      return;
    }
    setExporting(true);
    try {
      const supabase = createClient();
      const { data: entries, error } = await supabase
        .from("journal_entries")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const decryptedEntries = await Promise.all(
        (entries ?? []).map(async (entry: JournalEntry) => {
          try {
            const [title, body] = await Promise.all([
              entry.encrypted_title
                ? decryptText(entry.encrypted_title, cryptoKey, entry.iv)
                : Promise.resolve("Untitled"),
              decryptJson<DecryptedBody>(entry.encrypted_body, cryptoKey, entry.iv),
            ]);
            return {
              id: entry.id,
              title,
              date: entry.created_at,
              ...body,
            };
          } catch {
            return {
              id: entry.id,
              title: "[Decryption failed]",
              date: entry.created_at,
            };
          }
        })
      );

      const readable = decryptedEntries
        .map((e) => {
          const lines = [
            `# ${e.title}`,
            `Date: ${format(new Date(e.date), "MMMM d, yyyy")}`,
            "",
          ];
          const fields: { key: string; label: string }[] = [
            { key: "what_happened", label: "What happened" },
            { key: "what_felt", label: "What you felt" },
            { key: "what_learned", label: "What you learned" },
            { key: "needs_attention", label: "What needs attention" },
            { key: "choosing_next", label: "What you are choosing next" },
            { key: "prayer_intention", label: "Prayer / Intention" },
            { key: "raw_dictation", label: "Raw dictation" },
          ];
          for (const { key, label } of fields) {
            const val = (e as Record<string, string>)[key];
            if (val) lines.push(`## ${label}`, val, "");
          }
          lines.push("---", "");
          return lines.join("\n");
        })
        .join("\n");

      const exportText = `# Captain's Log — Decrypted Archive\nExported: ${new Date().toISOString()}\nEntries: ${decryptedEntries.length}\n\n---\n\n${readable}`;
      download(exportText, "captainslog-decrypted-archive.txt");
      toast.success("Decrypted archive downloaded.");
    } catch {
      toast.error("Export failed.");
    } finally {
      setExporting(false);
    }
  }

  function download(content: string, filename: string) {
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!isKeySet) {
    return (
      <AppLayout>
        <PassphraseGate salt={salt} mode={salt ? "unlock" : "create"} />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Export Data</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Your data, your choice. Export it anytime.
          </p>
        </div>

        <Separator />

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              Encrypted Backup
            </CardTitle>
            <CardDescription>
              Download all your encrypted data as a JSON file. You need your passphrase
              to decrypt it. Safe to store anywhere.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={exportEncrypted}
              disabled={exporting}
              variant="outline"
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              {exporting ? "Exporting..." : "Download Encrypted Backup"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400" />
              Decrypted Readable Archive
            </CardTitle>
            <CardDescription>
              Download a human-readable plaintext archive of all journal entries.
              Handle with care — this file is not encrypted.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="border-amber-500/30 bg-amber-500/10 text-amber-200 text-xs">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <div className="ml-2">
                This file will contain your decrypted journal entries in plaintext.
                Store and transmit it securely. Captain&apos;s Log will not save
                this file — it is generated entirely in your browser.
              </div>
            </Alert>
            <Button
              onClick={exportDecrypted}
              disabled={exporting}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              {exporting ? "Decrypting & Exporting..." : "Download Decrypted Archive"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

"use client";

import { useState } from "react";
import { useKey } from "@/lib/key-context";
import { encryptJson, generateIV } from "@/lib/crypto";
import { AppLayout } from "@/components/layout/app-layout";
import { PassphraseGate } from "@/components/auth/passphrase-gate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Alert } from "@/components/ui/alert";
import { ShieldAlert, Upload, Sparkles, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function ImportPage() {
  const { cryptoKey, salt, isKeySet } = useKey();
  const [rawText, setRawText] = useState("");
  const [showAIWarning, setShowAIWarning] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [imported, setImported] = useState(false);

  async function handleDirectImport() {
    if (!rawText.trim() || !cryptoKey) return;
    setProcessing(true);
    try {
      const memory = { raw: rawText };
      const iv = generateIV();
      const enc = await encryptJson(memory, cryptoKey, iv);
      const envelope = JSON.stringify({ iv: enc.iv, ciphertext: enc.ciphertext });

      await fetch("/api/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ encrypted_memory_blob: envelope }),
      });

      toast.success("Memory imported and encrypted.");
      setImported(true);
    } catch {
      toast.error("Import failed.");
    } finally {
      setProcessing(false);
    }
  }

  async function handleAIOrganize() {
    setShowAIWarning(false);
    setProcessing(true);
    try {
      const res = await fetch("/api/ai/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: rawText, mode: "memory_map" }),
      });

      if (!res.ok) throw new Error("AI processing failed");
      const data = await res.json();

      const memory = { raw: rawText, organized: data.result };

      if (!cryptoKey) throw new Error("Key not set");
      const iv = generateIV();
      const enc = await encryptJson(memory, cryptoKey, iv);
      const envelope = JSON.stringify({ iv: enc.iv, ciphertext: enc.ciphertext });

      await fetch("/api/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ encrypted_memory_blob: envelope }),
      });

      toast.success("Memory organized by AI and encrypted.");
      setImported(true);
    } catch {
      toast.error("AI organization failed.");
    } finally {
      setProcessing(false);
    }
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
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Import AI Memory</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Bring your ChatGPT memory export, Claude context, or any personal
            profile text into Captain&apos;s Log.
          </p>
        </div>

        {imported ? (
          <Card className="border-green-500/30 bg-green-500/5">
            <CardContent className="p-8 flex flex-col items-center gap-3 text-center">
              <CheckCircle className="w-8 h-8 text-green-400" />
              <h2 className="font-semibold">Memory Imported</h2>
              <p className="text-sm text-muted-foreground">
                Your memory has been encrypted and saved. Visit your Memory Map
                to view and organize it.
              </p>
              <Button variant="outline" onClick={() => setImported(false)}>
                Import More
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Paste Your Memory Export</CardTitle>
                <CardDescription>
                  Export your memory from ChatGPT (Settings → Personalization → Memory →
                  Export) or copy your Claude context/profile. Paste it here.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="import-text">Memory / Profile Text</Label>
                  <Textarea
                    id="import-text"
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    placeholder="Paste your exported memory, profile, or context here..."
                    className="min-h-[200px] font-mono text-sm"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={handleDirectImport}
                    disabled={processing || !rawText.trim()}
                    className="gap-2 flex-1"
                    variant="outline"
                  >
                    <Upload className="w-4 h-4" />
                    {processing ? "Encrypting..." : "Import & Encrypt (No AI)"}
                  </Button>

                  <Button
                    onClick={() => setShowAIWarning(true)}
                    disabled={processing || !rawText.trim()}
                    className="gap-2 flex-1"
                  >
                    <Sparkles className="w-4 h-4" />
                    Organize with AI, Then Encrypt
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/30 bg-card/30">
              <CardContent className="p-4 space-y-3">
                <h3 className="text-sm font-medium">How this works</h3>
                <ul className="text-xs text-muted-foreground space-y-1.5 list-disc list-inside">
                  <li>
                    <strong>Import without AI:</strong> Your text is encrypted immediately in
                    your browser. Nothing is sent to any external service.
                  </li>
                  <li>
                    <strong>Organize with AI:</strong> Your pasted text is sent to OpenAI to
                    be organized into themes. You will see a privacy warning first.
                    The organized result is then encrypted before storage.
                  </li>
                  <li>
                    Either way, the server only stores encrypted data. Only you can
                    decrypt it with your passphrase.
                  </li>
                </ul>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Dialog open={showAIWarning} onOpenChange={setShowAIWarning}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              Privacy Notice — AI Processing
            </DialogTitle>
            <DialogDescription className="space-y-3 text-sm text-muted-foreground">
              <Alert className="border-amber-500/30 bg-amber-500/10 text-amber-200 text-xs">
                The pasted text will be sent to OpenAI for organization. AI
                processing depends on OpenAI&apos;s privacy terms and your API
                account configuration.
              </Alert>
              <span className="block text-xs">
                After AI processing, the organized result will be encrypted in
                your browser before being stored. Only you can decrypt it.
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowAIWarning(false)}>
              Cancel
            </Button>
            <Button onClick={handleAIOrganize} disabled={processing} className="gap-2">
              <Sparkles className="w-4 h-4" />
              {processing ? "Processing..." : "Proceed"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

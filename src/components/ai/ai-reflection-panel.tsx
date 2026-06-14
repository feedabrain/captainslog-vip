"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { Sparkles, ShieldAlert, Copy, Check } from "lucide-react";
import type { AIReflectionMode } from "@/types";
import { toast } from "sonner";

interface AIReflectionPanelProps {
  plaintext: string;
  onResult?: (result: string, mode: AIReflectionMode) => void;
}

const REFLECTION_MODES: { value: AIReflectionMode; label: string }[] = [
  { value: "summarize", label: "Summarize this entry" },
  { value: "organize_themes", label: "Organize by theme" },
  { value: "extract_decisions", label: "Extract decisions" },
  { value: "extract_actions", label: "Extract action items" },
  { value: "emotional_patterns", label: "Reflect emotional patterns" },
  { value: "second_person", label: "Second-person summary" },
  { value: "recurring_themes", label: "Identify recurring themes" },
  { value: "memory_map", label: "Add to memory map" },
];

export function AIReflectionPanel({ plaintext, onResult }: AIReflectionPanelProps) {
  const [mode, setMode] = useState<AIReflectionMode>("second_person");
  const [showWarning, setShowWarning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);

  function handleReflect() {
    setShowWarning(true);
  }

  async function confirmReflect() {
    setShowWarning(false);
    setLoading(true);
    setResult("");

    try {
      const res = await fetch("/api/ai/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: plaintext, mode }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "AI reflection failed");
      }

      const data = await res.json();
      setResult(data.result);
      onResult?.(data.result, mode);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI reflection failed");
    } finally {
      setLoading(false);
    }
  }

  async function copyResult() {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Select
          value={mode}
          onValueChange={(v) => setMode(v as AIReflectionMode)}
        >
          <SelectTrigger className="flex-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {REFLECTION_MODES.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          onClick={handleReflect}
          disabled={loading || !plaintext.trim()}
          className="gap-2 shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Reflecting..." : "Reflect with AI"}
        </Button>
      </div>

      {result && (
        <Card className="p-4 border-primary/20 bg-primary/5 relative">
          <div className="flex items-start justify-between gap-2 mb-2">
            <Badge variant="outline" className="text-xs border-primary/30 text-primary">
              AI Reflection
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              className="w-6 h-6 shrink-0"
              onClick={copyResult}
            >
              {copied ? (
                <Check className="w-3 h-3 text-green-400" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </Button>
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
            {result}
          </p>
        </Card>
      )}

      <Dialog open={showWarning} onOpenChange={setShowWarning}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              Privacy Notice — AI Processing
            </DialogTitle>
            <DialogDescription className="space-y-3 text-sm text-muted-foreground">
              <Alert className="border-amber-500/30 bg-amber-500/10 text-amber-200 text-xs leading-relaxed">
                This will send the selected decrypted content to the AI
                provider for processing. Your encrypted journal remains
                private in Captain&apos;s Log storage, but AI processing
                depends on the provider&apos;s privacy terms.
              </Alert>
              <span className="block font-medium text-foreground">What happens:</span>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Selected text is decrypted locally in your browser</li>
                <li>Decrypted text is sent to the OpenAI API over HTTPS</li>
                <li>OpenAI processes the text and returns a reflection</li>
                <li>The AI output is returned to you — you choose to save it</li>
                <li>OpenAI data retention depends on your API account configuration</li>
              </ul>
              <span className="block text-xs">
                Captain&apos;s Log stores only encrypted data. Only you
                control when and what content is sent for AI processing.
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setShowWarning(false)}>
              Cancel
            </Button>
            <Button onClick={confirmReflect} className="gap-2">
              <Sparkles className="w-4 h-4" />
              Proceed with AI Reflection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

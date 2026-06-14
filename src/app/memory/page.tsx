"use client";

import { useEffect, useState } from "react";
import { useKey } from "@/lib/key-context";
import { decryptJson, encryptJson, generateIV } from "@/lib/crypto";
import { AppLayout } from "@/components/layout/app-layout";
import { PassphraseGate } from "@/components/auth/passphrase-gate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Brain,
  Briefcase,
  CheckCircle,
  Circle,
  Target,
  Heart,
  PenLine,
  RefreshCw,
  Save,
  Star,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import type { DecryptedMemory } from "@/types";

const MEMORY_CATEGORIES: {
  key: keyof DecryptedMemory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}[] = [
  { key: "projects", label: "Projects", icon: Briefcase, description: "Active projects and initiatives" },
  { key: "people", label: "People", icon: Users, description: "Important relationships and connections" },
  { key: "health", label: "Health", icon: Heart, description: "Health context and insights" },
  { key: "business", label: "Business", icon: Brain, description: "Business goals and context" },
  { key: "writing", label: "Writing", icon: PenLine, description: "Writing projects and ideas" },
  { key: "spiritual", label: "Spiritual", icon: Star, description: "Spiritual reflections and practices" },
  { key: "decisions", label: "Decisions", icon: CheckCircle, description: "Key decisions made" },
  { key: "patterns", label: "Patterns", icon: RefreshCw, description: "Recurring patterns and behaviors" },
  { key: "open_loops", label: "Open Loops", icon: Circle, description: "Unresolved items and open threads" },
  { key: "goals", label: "Goals", icon: Target, description: "Long-term goals and aspirations" },
];

interface MemoryEnvelope {
  iv: string;
  ciphertext: string;
}

export default function MemoryPage() {
  const { cryptoKey, salt, isKeySet } = useKey();
  const [memory, setMemory] = useState<DecryptedMemory>({});
  const [editKey, setEditKey] = useState<keyof DecryptedMemory | null>(null);
  const [editValue, setEditValue] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!cryptoKey) return;
    let cancelled = false;

    fetch("/api/memory")
      .then((r) => r.json())
      .then(async (data) => {
        if (cancelled || !data.memory?.encrypted_memory_blob) return;
        try {
          const envelope: MemoryEnvelope = JSON.parse(data.memory.encrypted_memory_blob);
          const decoded = await decryptJson<DecryptedMemory>(
            envelope.ciphertext,
            cryptoKey,
            envelope.iv
          );
          if (!cancelled) setMemory(decoded);
        } catch {
          // Could not decrypt
        }
      })
      .catch(() => {});

    return () => { cancelled = true; };
  }, [cryptoKey]);

  function startEdit(key: keyof DecryptedMemory) {
    const current = memory[key];
    setEditValue(Array.isArray(current) ? current.join("\n") : current ?? "");
    setEditKey(key);
  }

  async function saveEdit() {
    if (!editKey || !cryptoKey) return;
    setSaving(true);
    const items = editValue
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const updated = { ...memory, [editKey]: items };
    setMemory(updated);
    setEditKey(null);

    try {
      const iv = generateIV();
      const enc = await encryptJson(updated, cryptoKey, iv);
      const envelope: MemoryEnvelope = { iv: enc.iv, ciphertext: enc.ciphertext };

      await fetch("/api/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          encrypted_memory_blob: JSON.stringify(envelope),
        }),
      });
      toast.success("Memory map updated.");
    } catch {
      toast.error("Failed to save memory.");
    } finally {
      setSaving(false);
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
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Memory Map</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Your encrypted personal knowledge graph
          </p>
        </div>

        <Separator />

        <div className="grid md:grid-cols-2 gap-4">
          {MEMORY_CATEGORIES.map(({ key, label, icon: Icon, description }) => {
            const items = memory[key];
            const isEditing = editKey === key;

            return (
              <Card key={key} className="border-border/50">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Icon className="w-4 h-4 text-primary" />
                      {label}
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs"
                      onClick={() => isEditing ? saveEdit() : startEdit(key)}
                      disabled={saving}
                    >
                      {isEditing ? (
                        <><Save className="w-3 h-3 mr-1" />Save</>
                      ) : (
                        <><PenLine className="w-3 h-3 mr-1" />Edit</>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">{description}</p>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      placeholder="One item per line..."
                      className="min-h-[100px] text-sm"
                      autoFocus
                    />
                  ) : Array.isArray(items) && items.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((item, i) => (
                        <Badge key={i} variant="secondary" className="text-xs font-normal">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">
                      No {label.toLowerCase()} yet — click Edit to add
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="border-border/30 bg-card/30">
          <CardContent className="p-4 flex items-start gap-3">
            <Brain className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your memory map is encrypted and stored as a single encrypted blob.
              Only you can decrypt and read it. Use the Import page to bring in
              memories from ChatGPT, Claude, or other AI assistants.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

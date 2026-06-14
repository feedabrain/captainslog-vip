"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useKey } from "@/lib/key-context";
import { createClient } from "@/lib/supabase/client";
import { AppLayout } from "@/components/layout/app-layout";
import { PassphraseGate } from "@/components/auth/passphrase-gate";
import { EntryCard } from "@/components/journal/entry-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Lock, PenLine, Shield } from "lucide-react";
import type { JournalEntry } from "@/types";

export default function DashboardPage() {
  const { isKeySet } = useKey();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [salt, setSalt] = useState<string | null>(null);
  const [saltLoaded, setSaltLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    const run = async () => {
      const { data, error } = await supabase
        .from("journal_entries")
        .select("*")
        .order("created_at", { ascending: false });

      if (cancelled) return;
      if (!error && data) {
        setEntries(data);
        if (data.length > 0) setSalt(data[0].salt);
      }
      setLoading(false);
      setSaltLoaded(true);
    };

    run().catch(() => {
      if (!cancelled) {
        setLoading(false);
        setSaltLoaded(true);
      }
    });

    return () => { cancelled = true; };
  }, [refreshKey]);

  function handleUnlocked() {
    setRefreshKey((k) => k + 1);
  }

  if (!saltLoaded) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
          Loading...
        </div>
      </AppLayout>
    );
  }

  if (!isKeySet) {
    return (
      <AppLayout>
        <PassphraseGate
          salt={salt}
          mode={entries.length === 0 ? "create" : "unlock"}
          onUnlocked={handleUnlocked}
          onKeyCreated={(newSalt) => setSalt(newSalt)}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Your Log</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {entries.length} {entries.length === 1 ? "entry" : "entries"} —
              all encrypted
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-primary">
              <Lock className="w-3 h-3" />
              <span>Unlocked</span>
            </div>
            <Link href="/log/new">
              <Button size="sm" className="gap-1.5">
                <PenLine className="w-3.5 h-3.5" />
                New Entry
              </Button>
            </Link>
          </div>
        </div>

        <Separator />

        {loading ? (
          <div className="text-center text-muted-foreground text-sm py-12">
            Loading entries...
          </div>
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="p-4 rounded-full bg-primary/10 border border-primary/20">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-medium">Your log is empty</h2>
              <p className="text-sm text-muted-foreground max-w-sm">
                Begin your first Captain&apos;s Log entry. Everything you write
                will be encrypted before it leaves your browser.
              </p>
            </div>
            <Link href="/log/new">
              <Button className="gap-2">
                <PenLine className="w-4 h-4" />
                Write Your First Entry
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <EntryCard key={entry.id} entry={entry} />
            ))}
          </div>
        )}

        {/* Privacy notice */}
        <Card className="border-border/30 bg-card/30 mt-8">
          <CardContent className="p-4 flex items-start gap-3">
            <Shield className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              All journal entries are encrypted with AES-256-GCM using a key
              derived from your passphrase. The server stores only encrypted
              data. Your passphrase never leaves your device.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

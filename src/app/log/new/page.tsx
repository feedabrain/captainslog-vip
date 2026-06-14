"use client";

import { useKey } from "@/lib/key-context";
import { AppLayout } from "@/components/layout/app-layout";
import { PassphraseGate } from "@/components/auth/passphrase-gate";
import { EntryForm } from "@/components/journal/entry-form";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

export default function NewEntryPage() {
  const { isKeySet } = useKey();
  const [salt, setSalt] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("journal_entries")
      .select("salt")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setSalt(data.salt);
      });
  }, []);

  if (!isKeySet) {
    return (
      <AppLayout>
        <PassphraseGate
          salt={salt}
          mode={salt ? "unlock" : "create"}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <EntryForm />
      </div>
    </AppLayout>
  );
}

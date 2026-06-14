"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useKey } from "@/lib/key-context";
import { createClient } from "@/lib/supabase/client";
import { AppLayout } from "@/components/layout/app-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { AlertTriangle, Trash2 } from "lucide-react";
import { toast } from "sonner";

const CONFIRM_PHRASE = "delete my log forever";

export default function DeleteAccountPage() {
  const router = useRouter();
  const { clearKey } = useKey();
  const [phrase, setPhrase] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (phrase !== CONFIRM_PHRASE) {
      toast.error("Confirmation phrase doesn't match.");
      return;
    }

    setDeleting(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Delete all user data (RLS policies enforce ownership)
      await Promise.all([
        supabase.from("journal_entries").delete().eq("user_id", user.id),
        supabase.from("ai_sessions").delete().eq("user_id", user.id),
        supabase.from("user_memory").delete().eq("user_id", user.id),
        supabase.from("profiles").delete().eq("id", user.id),
      ]);

      // Sign out
      await supabase.auth.signOut();
      clearKey();

      toast.success("Account and all encrypted data deleted.");
      router.push("/");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Deletion failed.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AppLayout>
      <div className="max-w-xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-destructive">Delete Account</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Permanently delete your account and all encrypted data.
          </p>
        </div>

        <Separator />

        <Alert className="border-red-500/40 bg-red-500/10 text-red-200">
          <AlertTriangle className="w-4 h-4 text-red-400" />
          <div className="ml-2 space-y-1">
            <p className="font-semibold text-sm">This action is irreversible.</p>
            <p className="text-xs leading-relaxed">
              Deleting your account will permanently erase all journal entries,
              your memory map, AI session snapshots, and your profile. Because
              your data is encrypted with your passphrase and we do not hold
              that key, deleted data cannot be recovered by anyone.
            </p>
          </div>
        </Alert>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-base">What will be deleted</CardTitle>
            <CardDescription>
              All of the following data will be permanently erased
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {deletionItems.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Trash2 className="w-3.5 h-3.5 text-destructive shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-red-500/30">
          <CardHeader>
            <CardTitle className="text-base">Confirm deletion</CardTitle>
            <CardDescription>
              Type{" "}
              <code className="text-foreground font-mono text-xs bg-muted px-1 py-0.5 rounded">
                {CONFIRM_PHRASE}
              </code>{" "}
              to confirm
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="confirm-phrase">Confirmation phrase</Label>
              <Input
                id="confirm-phrase"
                value={phrase}
                onChange={(e) => setPhrase(e.target.value)}
                placeholder={CONFIRM_PHRASE}
                className="font-mono"
              />
            </div>

            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={phrase !== CONFIRM_PHRASE || deleting}
              className="w-full gap-2"
            >
              <Trash2 className="w-4 h-4" />
              {deleting ? "Deleting everything..." : "Delete My Account and All Data"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

const deletionItems = [
  "All encrypted journal entries",
  "All AI session snapshots",
  "Your encrypted memory map",
  "Your user profile",
  "Your authentication account",
];

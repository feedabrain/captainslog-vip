"use client";

import { useState } from "react";
import { useKey } from "@/lib/key-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import { KeyRound, AlertTriangle, Lock } from "lucide-react";
import { toast } from "sonner";

interface PassphraseGateProps {
  salt: string | null;
  onUnlocked?: () => void;
  mode?: "unlock" | "create";
  onKeyCreated?: (salt: string) => void;
}

export function PassphraseGate({
  salt,
  onUnlocked,
  mode = "unlock",
  onKeyCreated,
}: PassphraseGateProps) {
  const { setKeyFromPassphrase, initWithNewPassphrase } = useKey();
  const [passphrase, setPassphrase] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const requirements = [
    { label: "12+ characters", met: passphrase.length >= 12 },
    { label: "Uppercase letter", met: /[A-Z]/.test(passphrase) },
    { label: "Lowercase letter", met: /[a-z]/.test(passphrase) },
    { label: "Number", met: /[0-9]/.test(passphrase) },
    { label: "Symbol", met: /[^A-Za-z0-9]/.test(passphrase) },
  ];
  const passphraseValid = requirements.every((r) => r.met);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (!passphrase.trim()) return;
    setLoading(true);
    setError("");
    try {
      if (mode === "create") {
        if (passphrase !== confirm) {
          setError("Passphrases do not match.");
          return;
        }
        if (!passphraseValid) {
          setError("Passphrase does not meet all requirements.");
          return;
        }
        const newSalt = await initWithNewPassphrase(passphrase);
        onKeyCreated?.(newSalt);
        toast.success("Encryption key set. Your journal is now protected.");
      } else {
        if (!salt) {
          setError("No encryption salt found.");
          return;
        }
        await setKeyFromPassphrase(passphrase, salt);
        onUnlocked?.();
        toast.success("Journal unlocked.");
      }
    } catch {
      setError(
        mode === "unlock"
          ? "Failed to unlock. Check your passphrase."
          : "Failed to set passphrase."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 border border-primary/30 mb-2">
            {mode === "create" ? (
              <KeyRound className="w-5 h-5 text-primary" />
            ) : (
              <Lock className="w-5 h-5 text-primary" />
            )}
          </div>
          <h2 className="text-xl font-semibold">
            {mode === "create" ? "Create Your Passphrase" : "Unlock Your Journal"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {mode === "create"
              ? "Your passphrase encrypts all journal data. It never leaves your device."
              : "Enter your passphrase to decrypt your journal entries."}
          </p>
        </div>

        {mode === "create" && (
          <Alert className="border-amber-500/30 bg-amber-500/10 text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <div className="ml-2 text-xs leading-relaxed">
              <strong>Warning:</strong> If you lose your passphrase, your
              encrypted data cannot be recovered. There is no reset. Store it
              safely.
            </div>
          </Alert>
        )}

        <form onSubmit={handleUnlock} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="passphrase">
              {mode === "create" ? "Choose a Passphrase" : "Passphrase"}
            </Label>
            <Input
              id="passphrase"
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder={
                mode === "create"
                  ? "12+ chars, uppercase, number, symbol"
                  : "Enter your passphrase"
              }
              autoComplete={mode === "create" ? "new-password" : "current-password"}
              required
            />
          </div>

          {mode === "create" && (
            <>
              {passphrase.length > 0 && (
                <ul className="space-y-1">
                  {requirements.map((r) => (
                    <li key={r.label} className="flex items-center gap-2 text-xs">
                      <span className={r.met ? "text-primary" : "text-muted-foreground"}>
                        {r.met ? "✓" : "○"}
                      </span>
                      <span className={r.met ? "text-primary" : "text-muted-foreground"}>
                        {r.label}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="confirm">Confirm Passphrase</Label>
                <Input
                  id="confirm"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Re-enter passphrase"
                  autoComplete="new-password"
                  required
                />
              </div>
            </>
          )}

          {error && (
            <p className="text-xs text-destructive">{error}</p>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={loading || !passphrase || (mode === "create" && (!passphraseValid || !confirm))}
          >
            {loading
              ? "Deriving key..."
              : mode === "create"
              ? "Protect My Journal"
              : "Unlock"}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground text-center">
          Your passphrase never leaves your browser. Encrypted with AES-256-GCM
          via the Web Crypto API.
        </p>
      </div>
    </div>
  );
}

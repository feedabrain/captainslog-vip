import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Lock, Shield, ShieldAlert, Sparkles, XCircle } from "lucide-react";

export default function PrivacySettingsPage() {
  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Privacy Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Understand what data is stored, how encryption works, and what AI processing involves.
          </p>
        </div>

        <Separator />

        {/* Encryption Status */}
        <Card className="border-green-500/30 bg-green-500/5">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Lock className="w-4 h-4 text-green-400" />
              Encryption Model
            </CardTitle>
            <CardDescription>
              Your current privacy tier
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                Tier 1 — Client-Side Encrypted Cloud
              </Badge>
            </div>
            <div className="space-y-2 text-sm">
              {encryptionFacts.map((f) => (
                <div key={f.label} className="flex items-start gap-2">
                  {f.secure ? (
                    <CheckCircle className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="font-medium">{f.label}:</span>{" "}
                    <span className="text-muted-foreground">{f.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Zero Knowledge Storage */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              Zero-Knowledge Storage
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-3 leading-relaxed">
            <p>
              Journal entries, tags, summaries, and memory are encrypted with
              AES-256-GCM in your browser before being sent to our servers.
            </p>
            <p>
              Your encryption key is derived from your passphrase using PBKDF2
              with 600,000 iterations and a random salt. The key is never
              transmitted or stored anywhere outside your browser session.
            </p>
            <p>
              <strong className="text-foreground">We cannot read your journal.</strong> The
              server stores only the encrypted blobs, salt, and IV needed for
              you to decrypt on your next session.
            </p>
          </CardContent>
        </Card>

        {/* AI Processing */}
        <Card className="border-amber-500/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              AI Processing Transparency
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-3 leading-relaxed">
            <p>
              AI reflection is entirely opt-in. No content is ever sent to an
              AI provider without your explicit action.
            </p>
            <p>
              When you click &ldquo;Reflect with AI,&rdquo; selected journal content
              is decrypted locally and transmitted to OpenAI&apos;s API over
              HTTPS. Captain&apos;s Log does not log or store plaintext at the
              server level. However, OpenAI may retain inputs depending on your
              API account configuration.
            </p>
            <p>
              <strong className="text-foreground">
                Do not use AI reflection for content you wish to remain
                completely private from all third parties.
              </strong>{" "}
              Use the encrypted storage tier for that. AI reflection is a
              separate, explicitly-triggered feature.
            </p>
          </CardContent>
        </Card>

        {/* Key Loss Warning */}
        <Card className="border-red-500/20 bg-red-500/5">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-red-400">
              <Sparkles className="w-4 h-4" />
              Passphrase Loss Warning
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground leading-relaxed">
            <p>
              <strong className="text-red-400">
                If you lose your passphrase, your encrypted data cannot be
                recovered.
              </strong>{" "}
              There is no password reset. There is no account recovery for
              encrypted journal content. Store your passphrase in a secure
              location such as a password manager.
            </p>
          </CardContent>
        </Card>

        {/* What is stored */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">What is Stored on Our Servers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {storedData.map((item) => (
                <div key={item.field} className="flex items-start gap-3 text-sm py-2 border-b border-border/30 last:border-0">
                  <div className="w-40 shrink-0 font-medium text-muted-foreground text-xs uppercase tracking-wide pt-0.5">
                    {item.field}
                  </div>
                  <div>
                    <p className="text-sm">{item.value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{item.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

const encryptionFacts = [
  { label: "Encryption algorithm", value: "AES-256-GCM", secure: true },
  { label: "Key derivation", value: "PBKDF2 / SHA-256 / 600k iterations", secure: true },
  { label: "Key storage", value: "In-memory only, never transmitted", secure: true },
  { label: "Plaintext journal stored on server", value: "Never", secure: true },
  { label: "Passphrase sent to server", value: "Never", secure: true },
  { label: "AI processing (optional)", value: "Plaintext sent to OpenAI when you request it", secure: false },
  { label: "AI provider data retention", value: "Depends on your OpenAI API account settings", secure: false },
];

const storedData = [
  {
    field: "Journal entries",
    value: "Encrypted blob only",
    note: "Server cannot read content",
  },
  {
    field: "Salt & IV",
    value: "Stored with each entry",
    note: "Required to decrypt — not sensitive on their own",
  },
  {
    field: "Email address",
    value: "Stored in profile table",
    note: "Used for authentication only",
  },
  {
    field: "Memory map",
    value: "Encrypted blob only",
    note: "Server cannot read content",
  },
  {
    field: "AI sessions",
    value: "Encrypted input/output snapshots (optional)",
    note: "Only stored if you choose to save AI reflections",
  },
];

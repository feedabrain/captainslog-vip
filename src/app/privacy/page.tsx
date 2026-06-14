import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/30 bg-background/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-16 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Privacy Policy</h1>
          <p className="text-sm text-muted-foreground">Effective: January 1, 2025</p>
        </div>

        <Separator />

        <div className="space-y-8 text-sm text-muted-foreground leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">Summary</h2>
            <p>
              Captain&apos;s Log is a privacy-first journaling application. Your journal entries are
              encrypted in your browser before storage. We cannot read your journal content. We do
              not sell your data. AI reflection is opt-in and transparent.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">Data We Store</h2>
            <ul className="space-y-2 list-disc list-inside">
              <li>
                <strong className="text-foreground">Email address</strong> — used for
                authentication via Supabase Auth
              </li>
              <li>
                <strong className="text-foreground">Encrypted journal blobs</strong> — AES-256-GCM
                ciphertext. We cannot decrypt these.
              </li>
              <li>
                <strong className="text-foreground">Encryption salt and IV</strong> — required for
                you to decrypt your own data. Not secret on their own.
              </li>
              <li>
                <strong className="text-foreground">Encrypted memory blobs</strong> — same
                encryption model as journal entries
              </li>
              <li>
                <strong className="text-foreground">Timestamps</strong> — entry creation and
                update times
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">Data We Do Not Store</h2>
            <ul className="space-y-2 list-disc list-inside">
              <li>Your encryption passphrase</li>
              <li>Your derived encryption key</li>
              <li>Plaintext journal content</li>
              <li>Plaintext AI prompts or responses (server-level)</li>
              <li>Analytics or behavioral tracking data on journal content</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">AI Processing</h2>
            <p>
              AI reflection is entirely opt-in. When you request AI processing, decrypted journal
              content is transmitted to OpenAI via HTTPS. Captain&apos;s Log does not log or store
              this plaintext at the server level. OpenAI&apos;s data handling is governed by their
              privacy policy and your API account configuration.
            </p>
            <p>
              We show a privacy notice before every AI request. We only transmit the minimum
              content necessary for the requested reflection.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">Your Rights</h2>
            <ul className="space-y-2 list-disc list-inside">
              <li>Export your encrypted data at any time</li>
              <li>Export a decrypted archive (after passphrase confirmation)</li>
              <li>Delete your account and all associated data permanently</li>
              <li>Request information about what we store</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">Key Loss</h2>
            <p>
              If you lose your passphrase, your encrypted journal data cannot be recovered. We do
              not hold your key. There is no recovery process for encrypted data.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-foreground">Contact</h2>
            <p>
              For privacy questions, email{" "}
              <a href="mailto:privacy@captainslog.vip" className="text-primary hover:underline">
                privacy@captainslog.vip
              </a>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}

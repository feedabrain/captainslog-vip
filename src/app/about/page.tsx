import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, BookOpen, Key, Lock, Shield, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background star-field">
      <header className="border-b border-border/30 bg-background/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </Button>
          </Link>
          <span className="text-sm font-medium text-primary tracking-wider">
            CAPTAIN&apos;S LOG
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-16 space-y-12">
        <div className="flex flex-col items-center gap-4 text-center">
          <Image
            src="/captainslog-logo.png"
            alt="Captain's Log"
            width={64}
            height={64}
            className="rounded-xl"
          />
          <h1 className="text-3xl font-bold">About Captain&apos;s Log</h1>
          <p className="text-muted-foreground max-w-xl">
            A sovereign AI-assisted journaling and thought organization system.
            Because Privacy is Very Important.
          </p>
        </div>

        <Separator />

        <section className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            Why Captain&apos;s Log Exists
          </h2>
          <div className="prose-captain text-muted-foreground space-y-4">
            <p>
              Most journaling apps are built around engagement metrics, cloud
              databases, and extracting value from your personal data. Your
              thoughts are stored as plaintext in someone else&apos;s database,
              accessible to the company, to their employees, to data breaches,
              and to government subpoenas.
            </p>
            <p>
              Captain&apos;s Log is built on a different premise: your journal
              entries are yours, and yours alone. The server stores only
              encrypted blobs. The encryption key never leaves your device. We
              architecturally cannot read your journal.
            </p>
            <p>
              AI assistance is powerful and optional. When you choose to use it,
              you are shown exactly what happens, who receives the content, and
              what the implications are. No surprises. No hidden data pipelines.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            The Philosophy
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {philosophy.map((p) => (
              <Card key={p.title} className="border-border/50">
                <CardContent className="p-4 space-y-2">
                  <h3 className="font-medium text-sm flex items-center gap-2">
                    <p.icon className="w-4 h-4 text-primary" />
                    {p.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {p.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">The Technology</h2>
          <div className="text-sm text-muted-foreground space-y-3 leading-relaxed">
            <p>
              Captain&apos;s Log is built on Next.js with Supabase for
              authentication and encrypted storage. Client-side encryption is
              implemented using the Web Crypto API — native browser cryptography,
              no third-party libraries required.
            </p>
            <p>
              Journal entries are encrypted with AES-256-GCM. Encryption keys
              are derived from your passphrase using PBKDF2 with 600,000
              iterations and a random per-user salt. The salt and IV are stored
              alongside the encrypted data so you can decrypt on any device with
              your passphrase.
            </p>
            <p>
              AI reflection uses OpenAI&apos;s API. The application is built
              with a modular AI provider interface so alternative providers
              (Claude, local models) can be added in future tiers.
            </p>
          </div>
        </section>

        <div className="text-center pt-8">
          <Link href="/login">
            <Button size="lg" className="gap-2">
              <BookOpen className="w-4 h-4" />
              Begin Your Log
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}

const philosophy = [
  {
    icon: Key,
    title: "Your Keys",
    description:
      "Encryption keys are derived from your passphrase and exist only in memory during your session. They are never stored or transmitted.",
  },
  {
    icon: Lock,
    title: "Your Data",
    description:
      "All journal content, memory, and reflections are encrypted before storage. The server is architecturally blind to your content.",
  },
  {
    icon: Sparkles,
    title: "Your Choice",
    description:
      "AI assistance is entirely opt-in. Every time content would be sent to an AI provider, you see a clear privacy notice and confirm explicitly.",
  },
  {
    icon: Shield,
    title: "Your Sovereignty",
    description:
      "Export your data at any time, in encrypted or decrypted form. Delete your account and all data permanently. No lock-in. No paywalls on your own data.",
  },
];

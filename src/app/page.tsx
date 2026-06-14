import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  BookOpen,
  Brain,
  Download,
  Key,
  Lock,
  Map,
  Shield,
  Sparkles,
  Star,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background star-field">
      {/* Header */}
      <header className="border-b border-border/30 bg-background/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Image
            src="/captainslog-logo.png"
            alt="Captain's Log"
            width={32}
            height={32}
            className="rounded-sm"
          />
          <div className="flex items-center gap-2">
            <Link href="/about">
              <Button variant="ghost" size="sm" className="text-muted-foreground">
                About
              </Button>
            </Link>
            <Link href="/login">
              <Button size="sm" className="gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Open Your Log
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-4 py-24 gap-8">
        <div className="flex flex-col items-center gap-6 max-w-3xl">
          <Image
            src="/captainslog-logo.png"
            alt="Captain's Log"
            width={160}
            height={160}
            className="rounded-2xl opacity-90"
            priority
          />

          <div className="space-y-4">
            <h1 className="text-6xl md:text-7xl font-bold tracking-tight text-foreground">
              Captain&apos;s Log
            </h1>
            <p className="text-2xl text-primary font-medium tracking-wider">
              Because Privacy is Very Important.
            </p>
          </div>

          <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
            A sovereign AI-assisted journaling and thought organization system.
          </p>

          <p className="text-base text-foreground/70 font-light italic">
            Your thoughts. Your keys. Your mind. Your data. Your story.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
            <Badge variant="outline" className="border-primary/40 text-primary gap-1.5 px-3 py-1">
              <Key className="w-3 h-3" /> Your keys
            </Badge>
            <Badge variant="outline" className="border-primary/40 text-primary gap-1.5 px-3 py-1">
              <Lock className="w-3 h-3" /> Client-side encryption
            </Badge>
            <Badge variant="outline" className="border-primary/40 text-primary gap-1.5 px-3 py-1">
              <Shield className="w-3 h-3" /> Zero plaintext storage
            </Badge>
          </div>

          <Link href="/login">
            <Button size="lg" className="gap-2 mt-2 px-8 text-base">
              <BookOpen className="w-4 h-4" />
              Begin Your Log
            </Button>
          </Link>
        </div>
      </section>

      <Separator className="opacity-20" />

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-center text-2xl font-semibold text-foreground mb-3">
            A Different Kind of Journal
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-xl mx-auto">
            Not a journaling app. A sovereign thought operating system.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f) => (
              <Card key={f.title} className="border-border/50 hover:border-primary/30 transition-colors">
                <CardContent className="p-5 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-md bg-primary/10 text-primary">
                      <f.icon className="w-4 h-4" />
                    </div>
                    <h3 className="font-medium text-sm">{f.title}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {f.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Separator className="opacity-20" />

      {/* Privacy Section */}
      <section className="py-20 px-4 bg-card/30">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 text-primary">
            <Shield className="w-5 h-5" />
            <h2 className="text-2xl font-semibold">Your Privacy, Architecturally Guaranteed</h2>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            Captain&apos;s Log encrypts your journal before it is stored. Your passphrase stays with you.
            Our servers store encrypted data, not readable journal entries. AI reflection is optional
            and only happens when you choose to send content to an AI provider.
          </p>

          <div className="grid sm:grid-cols-2 gap-4 text-left mt-8">
            <Card className="border-green-500/20 bg-green-500/5">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center gap-2 text-green-400">
                  <Lock className="w-4 h-4" />
                  <h3 className="font-medium text-sm">Zero-Knowledge Storage</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Journal entries are encrypted in your browser using AES-256-GCM before
                  leaving your device. The server stores only encrypted blobs. We cannot
                  read your journal.
                </p>
              </CardContent>
            </Card>

            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-400">
                  <Sparkles className="w-4 h-4" />
                  <h3 className="font-medium text-sm">AI Processing Transparency</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  AI reflection is entirely opt-in. When you request it, decrypted content
                  is sent to the AI provider. You are shown a clear privacy notice before
                  any content is transmitted.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Separator className="opacity-20" />

      {/* CTA */}
      <section className="py-20 px-4 text-center">
        <div className="max-w-xl mx-auto space-y-6">
          <Star className="w-8 h-8 text-primary mx-auto animate-subtle-pulse" />
          <h2 className="text-3xl font-bold">Begin Your Sovereign Log</h2>
          <p className="text-muted-foreground">
            Your keys. Your data. Your story. Your choice.
          </p>
          <Link href="/login">
            <Button size="lg" className="gap-2 px-8">
              <BookOpen className="w-4 h-4" />
              Open Your Log
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© 2025 CaptainsLog.vip — Because Privacy is Very Important.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <Link href="/about" className="hover:text-foreground transition-colors">
              About
            </Link>
            <Link href="/roadmap" className="hover:text-foreground transition-colors">
              Roadmap
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: BookOpen,
    title: "Journal Freely",
    description:
      "Structured daily entry format with seven reflection fields. Capture what happened, what you felt, what you learned, and what you're choosing next.",
  },
  {
    icon: Lock,
    title: "Keep Entries Encrypted",
    description:
      "Every entry is encrypted with AES-256-GCM using a key derived from your passphrase via PBKDF2. Encrypted before it leaves your browser.",
  },
  {
    icon: Sparkles,
    title: "Reflect with AI",
    description:
      "Optionally send entries to AI for reflection: summaries, theme extraction, action items, emotional patterns, and second-person narratives.",
  },
  {
    icon: Brain,
    title: "Build Your Memory Map",
    description:
      "Organize your encrypted knowledge into projects, people, health, business, writing, decisions, and open loops.",
  },
  {
    icon: Map,
    title: "Import Your AI Memory",
    description:
      "Bring in your ChatGPT or Claude memory exports. Process locally, encrypt, and own your personal knowledge graph.",
  },
  {
    icon: Download,
    title: "Export Your Data",
    description:
      "Export encrypted backups or decrypted readable archives. Your data is never locked in. You own it entirely.",
  },
];

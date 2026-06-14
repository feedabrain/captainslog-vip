import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, CheckCircle, Circle, Lock, Server, Sparkles, Wifi } from "lucide-react";

export default function RoadmapPage() {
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

      <main className="max-w-3xl mx-auto px-4 py-16 space-y-10">
        <div className="space-y-3">
          <h1 className="text-3xl font-bold">Sovereignty Roadmap</h1>
          <p className="text-muted-foreground max-w-xl">
            Captain&apos;s Log is designed as a layered sovereignty system.
            Each tier gives you more control over your data and infrastructure.
          </p>
        </div>

        <Separator />

        <div className="space-y-4">
          {tiers.map((tier) => (
            <Card
              key={tier.number}
              className={
                tier.current
                  ? "border-primary/40 bg-primary/5"
                  : "border-border/50"
              }
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${tier.current ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
                      <tier.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base">
                          Tier {tier.number}: {tier.title}
                        </CardTitle>
                        {tier.current && (
                          <Badge className="text-xs bg-primary/20 text-primary border-primary/30">
                            Current
                          </Badge>
                        )}
                        {tier.upcoming && (
                          <Badge variant="outline" className="text-xs text-muted-foreground">
                            Upcoming
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  {tier.current ? (
                    <CheckCircle className="w-4 h-4 text-primary shrink-0 mt-1" />
                  ) : (
                    <Circle className="w-4 h-4 text-muted-foreground/40 shrink-0 mt-1" />
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                  {tier.description}
                </p>
                <ul className="space-y-1">
                  {tier.features.map((f) => (
                    <li
                      key={f}
                      className="text-xs text-muted-foreground flex items-center gap-2"
                    >
                      <span className="w-1 h-1 rounded-full bg-primary/60 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-border/30 bg-card/30">
          <CardContent className="p-5 text-sm text-muted-foreground leading-relaxed">
            <p>
              The sovereignty ladder is intentional. Most users will be well-served
              by Tier 1. Power users and organizations can progress toward full
              infrastructure control at their own pace. Each tier is backward-compatible —
              your encrypted journal data moves with you.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

const tiers = [
  {
    number: 1,
    title: "Cloud-Hosted Encrypted Journal",
    icon: Lock,
    current: true,
    upcoming: false,
    description:
      "Cloud-hosted application and database with client-side encryption and user-held encryption keys. The server stores only encrypted blobs.",
    features: [
      "Cloud application & database",
      "Client-side AES-256-GCM encryption",
      "User-held passphrase — key never transmitted",
      "Optional AI reflection (opt-in, transparent)",
      "Encrypted export & import",
      "Full data deletion",
    ],
  },
  {
    number: 2,
    title: "Bring Your Own Storage",
    icon: Server,
    current: false,
    upcoming: true,
    description:
      "Keep the Captain's Log application layer but point your encrypted storage at your own S3 bucket, database, or self-hosted Supabase instance.",
    features: [
      "Custom storage backends",
      "Self-hosted Supabase support",
      "S3-compatible object storage",
      "Same client-side encryption model",
    ],
  },
  {
    number: 3,
    title: "Self-Hosted Captain's Log",
    icon: Server,
    current: false,
    upcoming: false,
    description:
      "Deploy the full Captain's Log application on your own infrastructure. Complete control over both application and data layers.",
    features: [
      "Docker-based self-hosting",
      "Full infrastructure control",
      "No dependency on captainslog.vip services",
      "Same security model",
    ],
  },
  {
    number: 4,
    title: "Local AI Processing",
    icon: Sparkles,
    current: false,
    upcoming: false,
    description:
      "Run AI reflection locally using Ollama, LM Studio, or other local model runners. Zero data leaves your machine for AI processing.",
    features: [
      "Local model integration (Ollama, LM Studio)",
      "Complete AI privacy — no external API calls",
      "Offline capable",
      "Custom model support",
    ],
  },
  {
    number: 5,
    title: "Sovereign Network Sync & Decentralized Identity",
    icon: Wifi,
    current: false,
    upcoming: false,
    description:
      "Peer-to-peer encrypted sync, decentralized identity, and cryptographic ownership of your personal knowledge graph.",
    features: [
      "P2P encrypted sync between devices",
      "Decentralized identity (DID)",
      "No central authentication required",
      "Cryptographic data ownership",
    ],
  },
];

"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useKey } from "@/lib/key-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  BookOpen,
  Brain,
  Download,
  Home,
  LogOut,
  Map,
  PenLine,
  Settings,
  Shield,
  Trash2,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/dashboard", label: "Log", icon: Home },
  { href: "/log/new", label: "New Entry", icon: PenLine },
  { href: "/memory", label: "Memory Map", icon: Brain },
  { href: "/import", label: "Import", icon: Upload },
];

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const { clearKey } = useKey();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    clearKey();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/dashboard">
          <Image
            src="/captainslog-logo.png"
            alt="Captain's Log"
            width={32}
            height={32}
            className="rounded-sm"
          />
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "gap-1.5 text-muted-foreground hover:text-foreground",
                  pathname.startsWith(href) && "text-primary bg-primary/10"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </Button>
            </Link>
          ))}
        </nav>

        <DropdownMenu>
          <DropdownMenuTrigger
            className="inline-flex items-center justify-center w-8 h-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem>
              <Link href="/settings/privacy" className="flex items-center gap-2 w-full">
                <Shield className="w-3.5 h-3.5" /> Privacy
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Link href="/settings/export" className="flex items-center gap-2 w-full">
                <Download className="w-3.5 h-3.5" /> Export Data
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Link href="/about" className="flex items-center gap-2 w-full">
                <BookOpen className="w-3.5 h-3.5" /> About
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Link href="/roadmap" className="flex items-center gap-2 w-full">
                <Map className="w-3.5 h-3.5" /> Roadmap
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <Link href="/settings/delete" className="flex items-center gap-2 w-full">
                <Trash2 className="w-3.5 h-3.5" /> Delete Account
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} className="gap-2 cursor-pointer">
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

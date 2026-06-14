"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useKey } from "@/lib/key-context";
import { decryptText, decryptJson } from "@/lib/crypto";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lock, BookOpen } from "lucide-react";
import { format } from "date-fns";
import type { JournalEntry } from "@/types";

interface EntryCardProps {
  entry: JournalEntry;
}

export function EntryCard({ entry }: EntryCardProps) {
  const { cryptoKey } = useKey();
  const [title, setTitle] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);

  useEffect(() => {
    if (!cryptoKey || !entry.encrypted_title) return;
    decryptText(entry.encrypted_title, cryptoKey, entry.iv)
      .then(setTitle)
      .catch(() => setTitle(null));
  }, [cryptoKey, entry.encrypted_title, entry.iv]);

  useEffect(() => {
    if (!cryptoKey || !entry.encrypted_tags) return;
    decryptJson<string[]>(entry.encrypted_tags, cryptoKey, entry.iv)
      .then(setTags)
      .catch(() => setTags([]));
  }, [cryptoKey, entry.encrypted_tags, entry.iv]);

  return (
    <Link href={`/log/${entry.id}`}>
      <Card className="hover:border-primary/40 transition-all duration-200 hover:bg-card/80 cursor-pointer group">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {cryptoKey ? (
                <BookOpen className="w-3.5 h-3.5 text-primary shrink-0" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              )}
              <h3 className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                {title ?? (
                  <span className="text-muted-foreground italic">
                    {cryptoKey ? "Decrypting..." : "Encrypted entry"}
                  </span>
                )}
              </h3>
            </div>
            <time className="text-xs text-muted-foreground shrink-0">
              {format(new Date(entry.created_at), "MMM d, yyyy")}
            </time>
          </div>
        </CardHeader>
        {tags.length > 0 && (
          <CardContent className="pt-0">
            <div className="flex flex-wrap gap-1">
              {tags.slice(0, 5).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs py-0">
                  {tag}
                </Badge>
              ))}
            </div>
          </CardContent>
        )}
      </Card>
    </Link>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono, Caveat } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { KeyProvider } from "@/lib/key-context";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-handwriting",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Captain's Log — Sovereign AI Journaling",
  description:
    "A sovereign AI-assisted journaling and thought organization system. Because Privacy is Very Important. Your keys. Your data. Your choice.",
  keywords: ["journaling", "privacy", "encrypted", "AI", "sovereign", "memory"],
  icons: {
    icon: "/captainslog-logo.png",
    apple: "/captainslog-logo.png",
  },
  openGraph: {
    title: "Captain's Log",
    description: "Your keys. Your data. Your choice.",
    url: "https://captainslog.vip",
    siteName: "Captain's Log",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${caveat.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <KeyProvider>
          {children}
          <Toaster theme="dark" />
        </KeyProvider>
      </body>
    </html>
  );
}

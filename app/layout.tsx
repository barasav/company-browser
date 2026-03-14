import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Company Browser",
  description: "Vyhledávání firem z RES s detaily z ARES",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased`}
      >
        <header className="border-b border-zinc-800 bg-zinc-950/80">
          <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3 sm:px-6">
            <Link
              href="/"
              className="text-sm font-medium text-zinc-300 transition-colors hover:text-white"
            >
              Company Browser
            </Link>
            <nav className="flex gap-4">
              <Link
                href="/"
                className="text-sm text-zinc-500 transition-colors hover:text-zinc-300"
              >
                Domů
              </Link>
              <Link
                href="/companies"
                className="text-sm text-zinc-500 transition-colors hover:text-zinc-300"
              >
                Firmy
              </Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}

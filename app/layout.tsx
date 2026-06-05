import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { ThemeToggle } from '@/components/theme-toggle';
import { SearchBar } from '@/components/search-bar';
import Link from 'next/link';
import { Layers } from 'lucide-react';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ChainIntel — Multi-Chain Wallet & Token Intelligence',
  description:
    'Unified portfolio tracker and token scanner for Ethereum, BNB Chain, Solana, Bitcoin and more.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="min-h-screen flex flex-col">
        <Providers>
          <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-sm">
            <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
              <Link href="/" className="flex items-center gap-2 shrink-0">
                <Layers className="h-5 w-5 text-primary" />
                <span className="font-semibold text-sm">ChainIntel</span>
              </Link>
              <div className="flex-1 max-w-xl">
                <SearchBar size="md" />
              </div>
              <ThemeToggle />
            </div>
          </header>

          <main className="flex-1">{children}</main>

          <footer className="border-t border-border mt-auto">
            <div className="mx-auto max-w-7xl px-4 py-6 text-center text-xs text-muted-foreground space-y-1">
              <p>
                Data aggregated from Etherscan, Moralis, CoinGecko, GoPlus, GeckoTerminal, DexScreener
                and mempool.space. May be delayed or incomplete.
              </p>
              <p>
                <strong>Not financial advice.</strong> Security scores are heuristic, not a guarantee of safety.
                Always do your own research before making investment decisions.
              </p>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}

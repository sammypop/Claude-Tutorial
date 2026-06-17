import { SearchBar } from '@/components/search-bar';
import { Layers, Wallet, Search, Shield, Zap } from 'lucide-react';

const EXAMPLE_ADDRESSES = [
  { label: 'Vitalik.eth (ETH wallet)', address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045' },
  { label: 'USDT on Ethereum', address: '0xdAC17F958D2ee523a2206206994597C13D831ec7' },
  { label: 'USDT on BNB Chain', address: '0x55d398326f99059fF775485246999027B3197955' },
];

const FEATURES = [
  {
    icon: Wallet,
    title: 'Wallet Portfolio',
    desc: 'Native balance, all tokens with USD values, NFTs, and spam filtering across every EVM chain, Solana, and Bitcoin.',
  },
  {
    icon: Search,
    title: 'Token Scanner',
    desc: 'Market cap, supply, holders, top-10 distribution chart, verification status, and DEX metrics in one view.',
  },
  {
    icon: Shield,
    title: 'Security Analysis',
    desc: 'GoPlus-powered risk score — honeypot detection, tax rates, mint authority, LP lock status, and more.',
  },
  {
    icon: Zap,
    title: 'Auto-Detection',
    desc: 'Paste any address. We detect BTC, SOL, or EVM automatically and route you to the right view instantly.',
  },
];

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="mx-auto w-full max-w-3xl px-4 py-20 text-center">
        <div className="mb-6 flex justify-center">
          <div className="rounded-2xl bg-primary/10 p-4 ring-1 ring-primary/20">
            <Layers className="h-10 w-10 text-primary" />
          </div>
        </div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Multi-Chain Wallet &amp;{' '}
          <span className="text-primary">Token Intelligence</span>
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto">
          One dashboard for portfolio balances and token analytics across Ethereum, BNB Chain,
          Solana, Bitcoin, and every major EVM chain.
        </p>

        <div className="mt-10">
          <SearchBar size="lg" />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-muted-foreground">Try:</span>
          {EXAMPLE_ADDRESSES.map((ex) => (
            <a
              key={ex.address}
              href={`/wallet/${ex.address}`}
              className="text-xs text-primary hover:underline font-mono"
            >
              {ex.label}
            </a>
          ))}
        </div>
      </section>

      {/* Feature grid */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-20">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-border bg-card p-5 space-y-3"
            >
              <div className="rounded-lg bg-primary/10 p-2.5 w-fit">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold text-sm">{f.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Chains */}
      <section className="border-t border-border bg-card/30">
        <div className="mx-auto max-w-5xl px-4 py-10 text-center">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-5">Supported chains</p>
          <div className="flex flex-wrap justify-center gap-3">
            {['Ethereum', 'BNB Chain', 'Polygon', 'Base', 'Arbitrum', 'Optimism', 'Avalanche', 'Solana', 'Bitcoin'].map((chain) => (
              <span key={chain} className="rounded-full border border-border px-3 py-1 text-xs font-medium">
                {chain}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

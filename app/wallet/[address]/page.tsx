'use client';

import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Wallet, ChevronDown, ChevronUp, ExternalLink, Search } from 'lucide-react';
import { MultiChainPortfolio, Portfolio, EVM_CHAINS } from '@/lib/adapters/types';
import { getChainById, getExplorerAddressUrl } from '@/lib/adapters/registry';
import { formatUsd, formatBalance } from '@/lib/format';
import { AddressDisplay } from '@/components/address-display';
import { MetricCard } from '@/components/metric-card';
import { TokenHoldingsTable } from '@/components/token-holdings-table';
import { ErrorCard } from '@/components/error-card';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import Image from 'next/image';
import { useState } from 'react';
import Link from 'next/link';

async function fetchWallet(address: string): Promise<MultiChainPortfolio> {
  const res = await fetch(`/api/wallet?address=${encodeURIComponent(address)}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to fetch wallet');
  }
  return res.json();
}

function ChainBadge({ chainId }: { chainId: string | number }) {
  const chain = getChainById(chainId as never);
  if (!chain) return null;
  return (
    <Badge variant="outline" className="gap-1.5 text-xs">
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: chain.color }} />
      {chain.shortName}
    </Badge>
  );
}

function NftSection({ portfolio }: { portfolio: Portfolio }) {
  const [open, setOpen] = useState(false);
  const nfts = portfolio.nfts ?? [];
  if (nfts.length === 0) return null;
  return (
    <div className="mt-4">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        NFTs ({nfts.reduce((s, n) => s + n.count, 0)})
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>
      {open && (
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {nfts.map((nft) => (
            <div key={nft.contractAddress ?? nft.name} className="rounded-lg border border-border p-3 text-center">
              <p className="text-sm font-medium truncate">{nft.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{nft.count} item{nft.count !== 1 ? 's' : ''}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PortfolioChain({ portfolio }: { portfolio: Portfolio }) {
  const explorerUrl = getExplorerAddressUrl(portfolio.chain, portfolio.address);
  const legitimateTokens = portfolio.tokens.filter((t) => !t.isSpam);

  return (
    <div className="space-y-4">
      {/* Native balance */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                {portfolio.native.symbol.slice(0, 3)}
              </div>
              <div>
                <p className="font-semibold">{portfolio.native.symbol}</p>
                <p className="text-xs text-muted-foreground">{portfolio.chainName} native</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-semibold">{formatBalance(portfolio.native.balance)} {portfolio.native.symbol}</p>
              {portfolio.native.usdValue !== undefined && (
                <p className="text-sm text-muted-foreground">{formatUsd(portfolio.native.usdValue)}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tokens */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Token Holdings</CardTitle>
        </CardHeader>
        <CardContent>
          <TokenHoldingsTable tokens={portfolio.tokens} totalUsd={portfolio.totalUsd} />
        </CardContent>
      </Card>

      {/* NFTs */}
      <Card>
        <CardContent className="p-4">
          <NftSection portfolio={portfolio} />
          {(portfolio.nfts?.length ?? 0) === 0 && (
            <p className="text-sm text-muted-foreground">No NFTs found on this chain</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function WalletSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12 w-64" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}

export default function WalletPage({ params }: { params: Promise<{ address: string }> }) {
  const { address } = use(params);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['wallet', address],
    queryFn: () => fetchWallet(address),
  });

  const explorerUrl = data?.chains[0]
    ? getExplorerAddressUrl(data.chains[0].chain, address)
    : undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5">
            <Wallet className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Wallet Portfolio</h1>
            <AddressDisplay address={address} explorerUrl={explorerUrl} chars={8} className="mt-0.5" />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {data && data.chains.map((p) => (
            <ChainBadge key={String(p.chain)} chainId={p.chain} />
          ))}
          <Link
            href={`/token/${address}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
          >
            <Search className="h-3 w-3" /> Scan as Token
          </Link>
        </div>
      </div>

      {/* Total USD */}
      {isLoading ? (
        <Skeleton className="h-16 w-56" />
      ) : data ? (
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Portfolio Value</p>
          <p className="text-4xl font-bold mt-1">{formatUsd(data.totalUsd)}</p>
        </div>
      ) : null}

      {error && <ErrorCard message={(error as Error).message} onRetry={() => refetch()} />}

      {isLoading && <WalletSkeleton />}

      {data && !isLoading && (
        <>
          {/* Multi-chain breakdown with tabs */}
          {data.chains.length === 1 ? (
            <PortfolioChain portfolio={data.chains[0]} />
          ) : (
            <Tabs defaultValue={String(data.chains[0].chain)}>
              <TabsList className="flex-wrap h-auto gap-1">
                <TabsTrigger value="all" className="text-xs">All Chains</TabsTrigger>
                {data.chains.map((p) => {
                  const chain = getChainById(p.chain as never);
                  return (
                    <TabsTrigger key={String(p.chain)} value={String(p.chain)} className="text-xs">
                      {chain?.shortName ?? p.chainName}
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              {/* All chains summary */}
              <TabsContent value="all">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {data.chains.map((p) => {
                    const chain = getChainById(p.chain as never);
                    const legit = p.tokens.filter((t) => !t.isSpam);
                    return (
                      <Card key={String(p.chain)}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <span
                                className="h-3 w-3 rounded-full"
                                style={{ backgroundColor: chain?.color }}
                              />
                              <span className="font-semibold text-sm">{p.chainName}</span>
                            </div>
                            <span className="text-sm font-bold">{formatUsd(p.totalUsd)}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {formatBalance(p.native.balance)} {p.native.symbol}
                            {legit.length > 0 && ` · ${legit.length} token${legit.length !== 1 ? 's' : ''}`}
                          </p>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </TabsContent>

              {data.chains.map((p) => (
                <TabsContent key={String(p.chain)} value={String(p.chain)}>
                  <PortfolioChain portfolio={p} />
                </TabsContent>
              ))}
            </Tabs>
          )}
        </>
      )}

      {data && data.totalUsd === 0 && !isLoading && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 gap-2">
            <Wallet className="h-8 w-8 text-muted-foreground" />
            <p className="text-muted-foreground text-sm">No assets found in this wallet</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

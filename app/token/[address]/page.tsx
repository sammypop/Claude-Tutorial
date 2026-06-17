'use client';

import { use, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Search, TrendingUp, TrendingDown, CheckCircle, XCircle,
  ExternalLink, ChevronDown, BarChart2, Users, Coins, Globe, Wallet
} from 'lucide-react';
import { TokenReport, EVM_CHAINS } from '@/lib/adapters/types';
import Link from 'next/link';
import { formatUsd, formatNumber, formatPercent, formatLargeNumber } from '@/lib/format';
import { AddressDisplay } from '@/components/address-display';
import { MetricCard } from '@/components/metric-card';
import { RiskBadge } from '@/components/risk-badge';
import { DistributionChart } from '@/components/distribution-chart';
import { ErrorCard } from '@/components/error-card';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';

const EVM_CHAIN_OPTIONS = [
  { id: 1, name: 'Ethereum' },
  { id: 56, name: 'BNB Chain' },
  { id: 137, name: 'Polygon' },
  { id: 8453, name: 'Base' },
  { id: 42161, name: 'Arbitrum' },
];

async function fetchToken(address: string, chainId: number): Promise<TokenReport> {
  const res = await fetch(
    `/api/token?address=${encodeURIComponent(address)}&chain=${chainId}`
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to fetch token data');
  }
  return res.json();
}

function TokenSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
      </div>
      <Skeleton className="h-40" />
      <Skeleton className="h-64" />
    </div>
  );
}

export default function TokenPage({ params }: { params: Promise<{ address: string }> }) {
  const { address } = use(params);
  const [selectedChain, setSelectedChain] = useState(1);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['token', address, selectedChain],
    queryFn: () => fetchToken(address, selectedChain),
  });

  const pricePositive = (data?.priceChange24h ?? 0) >= 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-4 justify-between">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-primary/10 p-2.5 shrink-0">
            <Search className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Token Scanner</h1>
            <AddressDisplay address={address} chars={8} className="mt-0.5" />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href={`/wallet/${address}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
          >
            <Wallet className="h-3 w-3" /> View as Wallet
          </Link>
        </div>

        {/* Chain selector for EVM */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Chain:</span>
          <select
            value={selectedChain}
            onChange={(e) => setSelectedChain(Number(e.target.value))}
            className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {EVM_CHAIN_OPTIONS.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <ErrorCard message={(error as Error).message} onRetry={() => refetch()} />}
      {isLoading && <TokenSkeleton />}

      {data && !isLoading && (
        <div className="space-y-6">
          {/* Token identity header */}
          <Card>
            <CardContent className="p-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                <div className="flex items-center gap-4">
                  {data.logo ? (
                    <Image
                      src={data.logo}
                      alt={data.symbol}
                      width={56}
                      height={56}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold text-primary">
                      {data.symbol.slice(0, 2)}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-2xl font-bold">{data.name}</h2>
                      <Badge variant="secondary">{data.symbol}</Badge>
                      <Badge variant="outline">{data.chainName}</Badge>
                      {data.verified ? (
                        <Badge variant="success" className="gap-1">
                          <CheckCircle className="h-3 w-3" /> Verified
                        </Badge>
                      ) : (
                        <Badge variant="danger" className="gap-1">
                          <XCircle className="h-3 w-3" /> Unverified
                        </Badge>
                      )}
                    </div>
                    <div className="mt-2 flex items-center gap-3 flex-wrap">
                      <AddressDisplay
                        address={data.address}
                        explorerUrl={data.links?.explorer}
                        chars={8}
                      />
                      {data.links?.website && (
                        <a
                          href={data.links.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <Globe className="h-3.5 w-3.5" /> Website
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Price */}
                {data.priceUsd !== undefined && (
                  <div className="text-right">
                    <p className="text-3xl font-bold">{formatUsd(data.priceUsd)}</p>
                    {data.priceChange24h !== undefined && (
                      <div className={`flex items-center justify-end gap-1 mt-1 text-sm font-medium ${pricePositive ? 'text-green-400' : 'text-red-400'}`}>
                        {pricePositive
                          ? <TrendingUp className="h-4 w-4" />
                          : <TrendingDown className="h-4 w-4" />}
                        {formatPercent(data.priceChange24h, true)} 24h
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Metrics row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard
              label="Market Cap"
              value={data.marketCapUsd ? formatUsd(data.marketCapUsd, true) : undefined}
              subvalue={data.fdvUsd ? `FDV: ${formatUsd(data.fdvUsd, true)}` : undefined}
              icon={<BarChart2 className="h-4 w-4" />}
            />
            <MetricCard
              label="Circulating Supply"
              value={data.circulatingSupply ? formatLargeNumber(data.circulatingSupply) : undefined}
              subvalue={data.symbol}
              icon={<Coins className="h-4 w-4" />}
            />
            <MetricCard
              label="Total Supply"
              value={data.totalSupply ? formatLargeNumber(data.totalSupply) : undefined}
              subvalue={data.symbol}
              icon={<Coins className="h-4 w-4" />}
            />
            <MetricCard
              label="Holders"
              value={data.holderCount ? formatNumber(data.holderCount, 0) : undefined}
              icon={<Users className="h-4 w-4" />}
            />
          </div>

          {/* Market metrics */}
          {(data.volume24hUsd || data.liquidityUsd) && (
            <div className="grid grid-cols-2 gap-4">
              {data.volume24hUsd && (
                <MetricCard
                  label="24h Volume"
                  value={formatUsd(data.volume24hUsd, true)}
                />
              )}
              {data.liquidityUsd && (
                <MetricCard
                  label="Liquidity"
                  value={formatUsd(data.liquidityUsd, true)}
                />
              )}
            </div>
          )}

          {/* Risk + Security */}
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Security Assessment
            </h2>
            <RiskBadge security={data.security} />
          </div>

          {/* Verification */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Contract Verification</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                {data.verified ? (
                  <CheckCircle className="h-4 w-4 text-green-400" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-400" />
                )}
                <span className="text-sm font-medium">
                  {data.verified ? 'Source code verified' : 'Source code not verified'}
                </span>
              </div>
              {data.contractName && (
                <p className="text-sm text-muted-foreground">Contract: <span className="text-foreground font-mono">{data.contractName}</span></p>
              )}
              {data.compilerVersion && (
                <p className="text-sm text-muted-foreground">Compiler: <span className="text-foreground font-mono">{data.compilerVersion}</span></p>
              )}
              {data.links?.explorer && (
                <a
                  href={data.links.explorer}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline mt-1"
                >
                  View on Explorer <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </CardContent>
          </Card>

          {/* Holder distribution */}
          {data.topHolders.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Holder Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <DistributionChart holders={data.topHolders} totalSupply={data.totalSupply} />
              </CardContent>
            </Card>
          )}

          {data.topHolders.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-10 gap-2 text-muted-foreground">
                <Users className="h-7 w-7" />
                <p className="text-sm">Holder distribution not available</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

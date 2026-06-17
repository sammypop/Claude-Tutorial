'use client';

import { useState } from 'react';
import { ChevronUp, ChevronDown, EyeOff, Eye, AlertTriangle } from 'lucide-react';
import { AssetHolding } from '@/lib/adapters/types';
import { formatUsd, formatBalance } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';

type SortKey = 'usdValue' | 'balance' | 'name';

interface TokenHoldingsTableProps {
  tokens: AssetHolding[];
  totalUsd: number;
  loading?: boolean;
}

export function TokenHoldingsTable({ tokens, totalUsd, loading }: TokenHoldingsTableProps) {
  const [showSpam, setShowSpam] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('usdValue');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const filtered = showSpam ? tokens : tokens.filter((t) => !t.isSpam);
  const spamCount = tokens.filter((t) => t.isSpam).length;

  const sorted = [...filtered].sort((a, b) => {
    let aVal = 0, bVal = 0;
    if (sortKey === 'usdValue') { aVal = a.usdValue ?? 0; bVal = b.usdValue ?? 0; }
    if (sortKey === 'balance') { aVal = parseFloat(a.balance); bVal = parseFloat(b.balance); }
    if (sortKey === 'name') return sortDir === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
    return sortDir === 'desc' ? bVal - aVal : aVal - bVal;
  });

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => d === 'desc' ? 'asc' : 'desc');
    else { setSortKey(key); setSortDir('desc'); }
  }

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k) return <ChevronDown className="h-3 w-3 opacity-30" />;
    return sortDir === 'desc' ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />;
  }

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (filtered.length === 0 && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-muted-foreground gap-2">
        <p className="text-sm">No token holdings found</p>
        {spamCount > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setShowSpam(true)}>
            Show {spamCount} hidden token{spamCount !== 1 ? 's' : ''}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filtered.length} token{filtered.length !== 1 ? 's' : ''}
          {spamCount > 0 && !showSpam && ` · ${spamCount} spam hidden`}
        </p>
        {spamCount > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setShowSpam(!showSpam)} className="gap-1.5">
            {showSpam ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showSpam ? 'Hide spam' : `Show ${spamCount} spam`}
          </Button>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30 text-muted-foreground text-xs">
              <th className="px-4 py-3 text-left font-medium">
                <button onClick={() => toggleSort('name')} className="flex items-center gap-1 hover:text-foreground">
                  Token <SortIcon k="name" />
                </button>
              </th>
              <th className="px-4 py-3 text-right font-medium">
                <button onClick={() => toggleSort('balance')} className="flex items-center gap-1 ml-auto hover:text-foreground">
                  Balance <SortIcon k="balance" />
                </button>
              </th>
              <th className="px-4 py-3 text-right font-medium">Price</th>
              <th className="px-4 py-3 text-right font-medium">
                <button onClick={() => toggleSort('usdValue')} className="flex items-center gap-1 ml-auto hover:text-foreground">
                  Value <SortIcon k="usdValue" />
                </button>
              </th>
              <th className="px-4 py-3 text-right font-medium">Portfolio %</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((token, i) => {
              const pct = totalUsd > 0 && token.usdValue ? (token.usdValue / totalUsd) * 100 : 0;
              return (
                <tr key={token.contractAddress ?? i} className="border-b border-border/50 hover:bg-accent/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      {token.logo ? (
                        <Image
                          src={token.logo}
                          alt={token.symbol}
                          width={28}
                          height={28}
                          className="rounded-full"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                        />
                      ) : (
                        <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                          {token.symbol.slice(0, 2)}
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{token.symbol}</p>
                        <p className="text-xs text-muted-foreground">{token.name}</p>
                      </div>
                      {token.isSpam && (
                        <Badge variant="danger" className="text-xs">
                          <AlertTriangle className="h-2.5 w-2.5 mr-1" />spam
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-sm">
                    {formatBalance(token.balance)}
                  </td>
                  <td className="px-4 py-3 text-right text-sm">
                    {token.usdPrice ? formatUsd(token.usdPrice) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {token.usdValue ? formatUsd(token.usdValue) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right text-muted-foreground text-sm">
                    {pct > 0 ? `${pct.toFixed(1)}%` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-2">
        {sorted.map((token, i) => {
          const pct = totalUsd > 0 && token.usdValue ? (token.usdValue / totalUsd) * 100 : 0;
          return (
            <div key={token.contractAddress ?? i} className="flex items-center justify-between rounded-lg border border-border p-3">
              <div className="flex items-center gap-2">
                {token.logo ? (
                  <Image src={token.logo} alt={token.symbol} width={32} height={32} className="rounded-full" />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                    {token.symbol.slice(0, 2)}
                  </div>
                )}
                <div>
                  <p className="font-medium text-sm">{token.symbol}</p>
                  <p className="text-xs text-muted-foreground">{formatBalance(token.balance)} {token.symbol}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-sm">{token.usdValue ? formatUsd(token.usdValue) : '—'}</p>
                {pct > 0 && <p className="text-xs text-muted-foreground">{pct.toFixed(1)}%</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const BASE = 'https://mempool.space/api';

export interface BitcoinAddressStats {
  address: string;
  chain_stats: {
    funded_txo_sum: number;
    spent_txo_sum: number;
    tx_count: number;
  };
  mempool_stats: {
    funded_txo_sum: number;
    spent_txo_sum: number;
    tx_count: number;
  };
}

export async function getBitcoinAddressStats(
  address: string
): Promise<BitcoinAddressStats | null> {
  try {
    const res = await fetch(`${BASE}/address/${address}`, { next: { revalidate: 0 } });
    if (!res.ok) return null;
    return res.json() as Promise<BitcoinAddressStats>;
  } catch {
    return null;
  }
}

export function getBtcBalance(stats: BitcoinAddressStats): number {
  const confirmed =
    stats.chain_stats.funded_txo_sum - stats.chain_stats.spent_txo_sum;
  const unconfirmed =
    stats.mempool_stats.funded_txo_sum - stats.mempool_stats.spent_txo_sum;
  return (confirmed + unconfirmed) / 1e8;
}

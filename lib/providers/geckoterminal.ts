const GT_BASE = 'https://api.geckoterminal.com/api/v2';
const DS_BASE = 'https://api.dexscreener.com/latest/dex';

const EVM_NETWORK_MAP: Record<number, string> = {
  1: 'eth',
  56: 'bsc',
  137: 'polygon_pos',
  8453: 'base',
  42161: 'arbitrum',
  10: 'optimism',
  43114: 'avax',
};

export interface DexTokenData {
  name?: string;
  symbol?: string;
  priceUsd?: number;
  priceChange24h?: number;
  volume24h?: number;
  liquidity?: number;
  fdvUsd?: number;
  marketCapUsd?: number;
  pairAddress?: string;
  dexName?: string;
}

async function gtFetch(path: string): Promise<unknown> {
  try {
    const res = await fetch(`${GT_BASE}${path}`, {
      headers: { Accept: 'application/json;version=20230302' },
      next: { revalidate: 0 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function dsFetch(path: string): Promise<unknown> {
  try {
    const res = await fetch(`${DS_BASE}${path}`, { next: { revalidate: 0 } });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function getGeckoTerminalToken(
  chainId: number,
  address: string
): Promise<DexTokenData | null> {
  const network = EVM_NETWORK_MAP[chainId];
  if (!network) return null;
  const data = await gtFetch(`/networks/${network}/tokens/${address}`) as {
    data?: {
      attributes?: {
        name?: string;
        symbol?: string;
        price_usd?: string;
        price_change_percentage?: { h24?: string };
        volume_usd?: { h24?: string };
        fdv_usd?: string;
        market_cap_usd?: string;
      };
      relationships?: {
        top_pools?: { data?: Array<{ id: string }> };
      };
    };
  } | null;

  if (!data?.data?.attributes) return null;
  const attr = data.data.attributes;

  return {
    name: attr.name,
    symbol: attr.symbol,
    priceUsd: attr.price_usd ? parseFloat(attr.price_usd) : undefined,
    priceChange24h: attr.price_change_percentage?.h24
      ? parseFloat(attr.price_change_percentage.h24)
      : undefined,
    volume24h: attr.volume_usd?.h24 ? parseFloat(attr.volume_usd.h24) : undefined,
    fdvUsd: attr.fdv_usd ? parseFloat(attr.fdv_usd) : undefined,
    marketCapUsd: attr.market_cap_usd ? parseFloat(attr.market_cap_usd) : undefined,
  };
}

export async function getDexScreenerToken(address: string): Promise<DexTokenData | null> {
  const data = await dsFetch(`/tokens/${address}`) as {
    pairs?: Array<{
      chainId?: string;
      dexId?: string;
      pairAddress?: string;
      baseToken?: { name?: string; symbol?: string };
      priceUsd?: string;
      priceChange?: { h24?: string };
      volume?: { h24?: number };
      liquidity?: { usd?: number };
      fdv?: number;
      marketCap?: number;
    }>;
  } | null;

  if (!data?.pairs?.length) return null;
  const pair = data.pairs[0];

  return {
    name: pair.baseToken?.name,
    symbol: pair.baseToken?.symbol,
    priceUsd: pair.priceUsd ? parseFloat(pair.priceUsd) : undefined,
    priceChange24h: pair.priceChange?.h24 ? parseFloat(pair.priceChange.h24) : undefined,
    volume24h: pair.volume?.h24,
    liquidity: pair.liquidity?.usd,
    fdvUsd: pair.fdv,
    marketCapUsd: pair.marketCap,
    pairAddress: pair.pairAddress,
    dexName: pair.dexId,
  };
}

export async function getSolanaGeckoTerminalToken(
  address: string
): Promise<DexTokenData | null> {
  const data = await gtFetch(`/networks/solana/tokens/${address}`) as {
    data?: {
      attributes?: {
        name?: string;
        symbol?: string;
        price_usd?: string;
        price_change_percentage?: { h24?: string };
        volume_usd?: { h24?: string };
        fdv_usd?: string;
        market_cap_usd?: string;
      };
    };
  } | null;

  if (!data?.data?.attributes) return null;
  const attr = data.data.attributes;

  return {
    name: attr.name,
    symbol: attr.symbol,
    priceUsd: attr.price_usd ? parseFloat(attr.price_usd) : undefined,
    priceChange24h: attr.price_change_percentage?.h24
      ? parseFloat(attr.price_change_percentage.h24)
      : undefined,
    volume24h: attr.volume_usd?.h24 ? parseFloat(attr.volume_usd.h24) : undefined,
    fdvUsd: attr.fdv_usd ? parseFloat(attr.fdv_usd) : undefined,
  };
}

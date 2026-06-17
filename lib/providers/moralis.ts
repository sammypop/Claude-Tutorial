const EVM_BASE = 'https://deep-index.moralis.io/api/v2.2';
const SOL_BASE = 'https://solana-gateway.moralis.io';
const KEY = process.env.MORALIS_API_KEY || '';

const EVM_CHAIN_MAP: Record<number, string> = {
  1: 'eth',
  56: 'bsc',
  137: 'polygon',
  8453: 'base',
  42161: 'arbitrum',
  10: 'optimism',
  43114: 'avalanche',
};

async function moralisFetch(url: string): Promise<unknown> {
  const res = await fetch(url, {
    headers: { 'X-API-Key': KEY },
    next: { revalidate: 0 },
  });
  if (res.status === 429) throw new Error('RATE_LIMIT');
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Moralis HTTP ${res.status}: ${text}`);
  }
  return res.json();
}

export interface MoralisToken {
  token_address: string;
  symbol: string;
  name: string;
  logo?: string;
  balance: string;
  decimals: number;
  usd_price?: number;
  usd_value?: number;
  possible_spam?: boolean;
  verified_contract?: boolean;
}

export interface MoralisNftCollection {
  name: string;
  symbol: string;
  contract_type: string;
  token_address: string;
  amount: string;
}

export async function getEvmTokenBalances(
  address: string,
  chainId: number
): Promise<MoralisToken[]> {
  const chain = EVM_CHAIN_MAP[chainId] || 'eth';
  try {
    const data = await moralisFetch(
      `${EVM_BASE}/wallets/${address}/tokens?chain=${chain}&exclude_spam=false`
    ) as { result?: MoralisToken[] };
    return data.result || [];
  } catch {
    return [];
  }
}

export async function getEvmNativeBalance(
  address: string,
  chainId: number
): Promise<{ balance: string } | null> {
  const chain = EVM_CHAIN_MAP[chainId] || 'eth';
  try {
    const data = await moralisFetch(
      `${EVM_BASE}/${address}/balance?chain=${chain}`
    ) as { balance?: string };
    return { balance: data.balance || '0' };
  } catch {
    return null;
  }
}

export interface MoralisNftResult {
  token_address: string;
  name?: string;
  symbol?: string;
  amount?: string;
  token_id?: string;
  metadata?: string;
}

export async function getEvmNfts(
  address: string,
  chainId: number
): Promise<MoralisNftResult[]> {
  const chain = EVM_CHAIN_MAP[chainId] || 'eth';
  try {
    const data = await moralisFetch(
      `${EVM_BASE}/${address}/nft?chain=${chain}&format=decimal&limit=20&exclude_spam=true`
    ) as { result?: MoralisNftResult[] };
    return data.result || [];
  } catch {
    return [];
  }
}

export interface MoralilsSolToken {
  mint: string;
  name: string;
  symbol: string;
  logo?: string;
  amount: string;
  decimals: number;
  usd_price?: number;
  usd_value?: number;
  possible_spam?: boolean;
}

export async function getSolanaTokens(address: string): Promise<MoralilsSolToken[]> {
  try {
    const data = await moralisFetch(
      `${SOL_BASE}/account/mainnet/${address}/tokens`
    ) as MoralilsSolToken[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function getSolanaBalance(address: string): Promise<{ solana: string } | null> {
  try {
    const data = await moralisFetch(
      `${SOL_BASE}/account/mainnet/${address}/balance`
    ) as { solana?: string };
    return { solana: data.solana || '0' };
  } catch {
    return null;
  }
}

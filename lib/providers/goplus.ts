const BASE = 'https://api.gopluslabs.io/api/v1';

interface GoPlusResult {
  code: number;
  message: string;
  result: Record<string, GoPlusTokenData>;
}

export interface GoPlusTokenData {
  is_honeypot?: string;
  buy_tax?: string;
  sell_tax?: string;
  is_mintable?: string;
  owner_address?: string;
  owner_change_balance?: string;
  is_open_source?: string;
  is_proxy?: string;
  is_blacklisted?: string;
  transfer_pausable?: string;
  cannot_sell_all?: string;
  trading_cooldown?: string;
  holder_count?: string;
  lp_holders?: Array<{
    address: string;
    percent: string;
    is_locked?: number;
    tag?: string;
  }>;
  total_supply?: string;
  token_name?: string;
  token_symbol?: string;
  dex?: Array<{
    name: string;
    liquidity: string;
    pair: string;
  }>;
  is_in_dex?: string;
  liquidity_value?: string;
}

async function goplusFetch(path: string): Promise<GoPlusResult | null> {
  try {
    const res = await fetch(`${BASE}${path}`, { next: { revalidate: 0 } });
    if (!res.ok) return null;
    return res.json() as Promise<GoPlusResult>;
  } catch {
    return null;
  }
}

const EVM_CHAIN_MAP: Record<number, string> = {
  1: '1',
  56: '56',
  137: '137',
  8453: '8453',
  42161: '42161',
  10: '10',
  43114: '43114',
};

export async function getEvmTokenSecurity(
  chainId: number,
  contractAddress: string
): Promise<GoPlusTokenData | null> {
  const chain = EVM_CHAIN_MAP[chainId] || '1';
  const data = await goplusFetch(
    `/token_security/${chain}?contract_addresses=${contractAddress}`
  );
  if (!data || data.code !== 1 || !data.result) return null;
  const key = contractAddress.toLowerCase();
  return data.result[key] || Object.values(data.result)[0] || null;
}

export async function getSolanaTokenSecurity(
  mintAddress: string
): Promise<GoPlusTokenData | null> {
  const data = await goplusFetch(
    `/solana/token_security?contract_addresses=${mintAddress}`
  );
  if (!data || data.code !== 1 || !data.result) return null;
  return data.result[mintAddress] || Object.values(data.result)[0] || null;
}

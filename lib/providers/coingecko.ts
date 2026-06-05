const BASE = 'https://api.coingecko.com/api/v3';
const KEY = process.env.COINGECKO_API_KEY || '';

async function geckoFetch(path: string): Promise<unknown> {
  const url = `${BASE}${path}`;
  const headers: Record<string, string> = {};
  if (KEY) headers['x-cg-demo-api-key'] = KEY;
  const res = await fetch(url, { headers, next: { revalidate: 0 } });
  if (res.status === 429) throw new Error('RATE_LIMIT');
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`CoinGecko HTTP ${res.status}`);
  return res.json();
}

export interface CoinGeckoMarketData {
  id: string;
  symbol: string;
  name: string;
  image?: { large?: string; small?: string };
  market_data?: {
    current_price?: { usd?: number };
    market_cap?: { usd?: number };
    fully_diluted_valuation?: { usd?: number };
    total_volume?: { usd?: number };
    price_change_percentage_24h?: number;
    circulating_supply?: number;
    total_supply?: number;
  };
  platforms?: Record<string, string>;
  links?: {
    homepage?: string[];
  };
}

export async function getTokenByContract(
  platform: string,
  contractAddress: string
): Promise<CoinGeckoMarketData | null> {
  try {
    const data = await geckoFetch(
      `/coins/${platform}/contract/${contractAddress.toLowerCase()}`
    );
    return data as CoinGeckoMarketData | null;
  } catch {
    return null;
  }
}

export async function getCoinPrice(coinId: string): Promise<number | null> {
  try {
    const data = await geckoFetch(
      `/simple/price?ids=${coinId}&vs_currencies=usd`
    ) as Record<string, { usd?: number }>;
    return data?.[coinId]?.usd ?? null;
  } catch {
    return null;
  }
}

export async function getSimplePrice(
  coinId: string
): Promise<{ usd: number; usd_24h_change?: number } | null> {
  try {
    const data = await geckoFetch(
      `/simple/price?ids=${coinId}&vs_currencies=usd&include_24hr_change=true`
    ) as Record<string, { usd?: number; usd_24h_change?: number }>;
    const item = data?.[coinId];
    if (!item?.usd) return null;
    return { usd: item.usd, usd_24h_change: item.usd_24h_change };
  } catch {
    return null;
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { detectAddress } from '@/lib/adapters/registry';
import { withCache, TTL } from '@/lib/cache';
import { TokenReport, CHAIN_COINGECKO_PLATFORM } from '@/lib/adapters/types';
import { getSourceCode, getTokenSupply, getTokenHolderCount, getTopTokenHolders } from '@/lib/providers/etherscan';
import { getTokenByContract } from '@/lib/providers/coingecko';
import { getGeckoTerminalToken, getDexScreenerToken, getSolanaGeckoTerminalToken } from '@/lib/providers/geckoterminal';
import { getEvmTokenSecurity, getSolanaTokenSecurity } from '@/lib/providers/goplus';
import { computeSecurityReport } from '@/lib/adapters/security';
import { EVM_CHAINS } from '@/lib/adapters/types';

const DEFAULT_EVM_CHAIN = 1;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const addressParam = searchParams.get('address');
  const chainParam = searchParams.get('chain');

  const schema = z.object({
    address: z.string().min(1),
    chain: z.string().optional(),
  });

  const parsed = schema.safeParse({ address: addressParam, chain: chainParam ?? undefined });
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
  }

  const { address, chain } = parsed.data;
  const detection = detectAddress(address);

  if (detection.chains.length === 0) {
    return NextResponse.json({ error: 'Unrecognized address format' }, { status: 400 });
  }

  const chainId = chain ? parseInt(chain, 10) : DEFAULT_EVM_CHAIN;
  const cacheKey = `token:${address}:${chainId}`;

  try {
    const result = await withCache<TokenReport>(cacheKey, TTL.TOKEN, async () => {
      if (detection.addressType === 'solana') {
        return buildSolanaTokenReport(address);
      }
      return buildEvmTokenReport(address, chainId);
    });

    return NextResponse.json(result);
  } catch (e) {
    console.error('Token API error:', e);
    return NextResponse.json({ error: 'Failed to fetch token data' }, { status: 500 });
  }
}

async function buildEvmTokenReport(address: string, chainId: number): Promise<TokenReport> {
  const chain = EVM_CHAINS.find((c) => c.id === chainId) ?? EVM_CHAINS[0];
  const platform = CHAIN_COINGECKO_PLATFORM[chainId];

  const [
    sourceResult,
    supplyResult,
    holderCountResult,
    topHoldersResult,
    geckoResult,
    gtResult,
    dsResult,
    securityResult,
  ] = await Promise.allSettled([
    platform ? getSourceCode(chainId, address) : Promise.resolve(null),
    getTokenSupply(chainId, address),
    getTokenHolderCount(chainId, address),
    getTopTokenHolders(chainId, address, 1, 10),
    platform ? getTokenByContract(platform, address) : Promise.resolve(null),
    getGeckoTerminalToken(chainId, address),
    getDexScreenerToken(address),
    getEvmTokenSecurity(chainId, address),
  ]);

  const source = sourceResult.status === 'fulfilled' ? sourceResult.value : null;
  const supply = supplyResult.status === 'fulfilled' ? supplyResult.value : null;
  const holderCount = holderCountResult.status === 'fulfilled' ? holderCountResult.value : null;
  const topHoldersRaw = topHoldersResult.status === 'fulfilled' ? topHoldersResult.value : [];
  const gecko = geckoResult.status === 'fulfilled' ? geckoResult.value : null;
  const gt = gtResult.status === 'fulfilled' ? gtResult.value : null;
  const ds = dsResult.status === 'fulfilled' ? dsResult.value : null;
  const goplusData = securityResult.status === 'fulfilled' ? securityResult.value : null;

  // Merge price data: CoinGecko > GeckoTerminal > DexScreener
  const priceUsd =
    gecko?.market_data?.current_price?.usd ??
    gt?.priceUsd ??
    ds?.priceUsd;
  const marketCapUsd =
    gecko?.market_data?.market_cap?.usd ??
    gt?.marketCapUsd ??
    ds?.marketCapUsd;
  const fdvUsd =
    gecko?.market_data?.fully_diluted_valuation?.usd ??
    gt?.fdvUsd ??
    ds?.fdvUsd;
  const volume24h =
    gecko?.market_data?.total_volume?.usd ??
    gt?.volume24h ??
    ds?.volume24h;
  const priceChange24h =
    gecko?.market_data?.price_change_percentage_24h ??
    gt?.priceChange24h ??
    ds?.priceChange24h;

  // Token total supply with decimals applied
  const rawSupply = supply || goplusData?.total_supply || null;
  const totalSupply = rawSupply ? rawSupply : undefined;

  // Top holders with % calculation
  const totalSupplyNum = rawSupply ? parseFloat(rawSupply) : 0;
  const topHolders = topHoldersRaw.map((h) => {
    const bal = parseFloat(h.TokenHolderQuantity);
    const pct = totalSupplyNum > 0 ? (bal / totalSupplyNum) * 100 : 0;
    return {
      address: h.TokenHolderAddress,
      balance: h.TokenHolderQuantity,
      pct,
    };
  });

  const security = computeSecurityReport(goplusData);

  const name = gecko?.name ?? gt?.name ?? ds?.name ?? 'Unknown Token';
  const symbol = gecko?.symbol?.toUpperCase() ?? gt?.symbol?.toUpperCase() ?? ds?.symbol ?? '???';

  return {
    address,
    chain: chainId,
    chainName: chain.name,
    name,
    symbol,
    decimals: 18,
    logo: gecko?.image?.large,
    priceUsd,
    priceChange24h,
    marketCapUsd,
    fdvUsd,
    volume24hUsd: volume24h,
    liquidityUsd: ds?.liquidity,
    circulatingSupply: gecko?.market_data?.circulating_supply?.toString(),
    totalSupply,
    holderCount: holderCount ?? (goplusData?.holder_count ? parseInt(goplusData.holder_count) : undefined),
    topHolders,
    verified: source?.isVerified ?? false,
    contractName: source?.contractName,
    compilerVersion: source?.compilerVersion,
    security,
    links: {
      explorer: `${chain.explorerUrl}/token/${address}`,
      website: gecko?.links?.homepage?.[0],
    },
  };
}

async function buildSolanaTokenReport(address: string): Promise<TokenReport> {
  const [geckoResult, gtResult, dsResult, securityResult] = await Promise.allSettled([
    getTokenByContract('solana', address),
    getSolanaGeckoTerminalToken(address),
    getDexScreenerToken(address),
    getSolanaTokenSecurity(address),
  ]);

  const gecko = geckoResult.status === 'fulfilled' ? geckoResult.value : null;
  const gt = gtResult.status === 'fulfilled' ? gtResult.value : null;
  const ds = dsResult.status === 'fulfilled' ? dsResult.value : null;
  const goplusData = securityResult.status === 'fulfilled' ? securityResult.value : null;

  const priceUsd = gecko?.market_data?.current_price?.usd ?? gt?.priceUsd ?? ds?.priceUsd;
  const marketCapUsd = gecko?.market_data?.market_cap?.usd ?? gt?.marketCapUsd ?? ds?.marketCapUsd;
  const security = computeSecurityReport(goplusData);

  const name = gecko?.name ?? gt?.name ?? ds?.name ?? 'Unknown Token';
  const symbol = gecko?.symbol?.toUpperCase() ?? gt?.symbol?.toUpperCase() ?? '???';

  return {
    address,
    chain: 'solana',
    chainName: 'Solana',
    name,
    symbol,
    decimals: 9,
    logo: gecko?.image?.large,
    priceUsd,
    priceChange24h: gecko?.market_data?.price_change_percentage_24h ?? gt?.priceChange24h,
    marketCapUsd,
    fdvUsd: gecko?.market_data?.fully_diluted_valuation?.usd ?? gt?.fdvUsd,
    volume24hUsd: gecko?.market_data?.total_volume?.usd ?? gt?.volume24h,
    circulatingSupply: gecko?.market_data?.circulating_supply?.toString(),
    totalSupply: gecko?.market_data?.total_supply?.toString(),
    holderCount: goplusData?.holder_count ? parseInt(goplusData.holder_count) : undefined,
    topHolders: [],
    verified: false,
    security,
    links: {
      explorer: `https://solscan.io/token/${address}`,
      website: gecko?.links?.homepage?.[0],
    },
  };
}

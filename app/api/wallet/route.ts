import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { detectAddress } from '@/lib/adapters/registry';
import { getEvmPortfolio } from '@/lib/adapters/evm';
import { getSolanaPortfolio } from '@/lib/adapters/solana';
import { getBitcoinPortfolio } from '@/lib/adapters/bitcoin';
import { getSimplePrice } from '@/lib/providers/coingecko';
import { withCache, TTL } from '@/lib/cache';
import { MultiChainPortfolio, Portfolio } from '@/lib/adapters/types';

const EVM_WALLET_CHAINS = [1, 56, 137, 8453, 42161];

const EVM_NATIVE_COIN: Record<number, string> = {
  1: 'ethereum',
  56: 'binancecoin',
  137: 'matic-network',
  8453: 'ethereum',
  42161: 'ethereum',
  10: 'ethereum',
  43114: 'avalanche-2',
};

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

  const cacheKey = `wallet:${address}:${chain || 'all'}`;

  try {
    const result = await withCache<MultiChainPortfolio>(cacheKey, TTL.WALLET, async () => {
      if (detection.addressType === 'bitcoin') {
        const portfolio = await getBitcoinPortfolio(address);
        return {
          address,
          chains: [portfolio],
          totalUsd: portfolio.totalUsd,
        };
      }

      if (detection.addressType === 'solana') {
        const portfolio = await getSolanaPortfolio(address);
        return {
          address,
          chains: [portfolio],
          totalUsd: portfolio.totalUsd,
        };
      }

      // EVM: determine which chains to query
      let chainsToQuery = EVM_WALLET_CHAINS;
      if (chain && chain !== 'all') {
        const chainId = parseInt(chain, 10);
        if (!isNaN(chainId)) chainsToQuery = [chainId];
      }

      // Fetch native prices in parallel
      const uniqueCoinIds = [...new Set(chainsToQuery.map((id) => EVM_NATIVE_COIN[id]).filter(Boolean))];
      const priceResults = await Promise.allSettled(
        uniqueCoinIds.map((coinId) => getSimplePrice(coinId))
      );
      const priceMap: Record<string, number | undefined> = {};
      uniqueCoinIds.forEach((coinId, i) => {
        const r = priceResults[i];
        priceMap[coinId] = r.status === 'fulfilled' && r.value ? r.value.usd : undefined;
      });

      // Fetch portfolios in parallel
      const portfolioResults = await Promise.allSettled(
        chainsToQuery.map((chainId) => {
          const coinId = EVM_NATIVE_COIN[chainId];
          const nativePrice = coinId ? priceMap[coinId] : undefined;
          return getEvmPortfolio(address, chainId, nativePrice);
        })
      );

      const portfolios: Portfolio[] = [];
      for (const r of portfolioResults) {
        if (r.status === 'fulfilled') portfolios.push(r.value);
      }

      // Filter chains with any holdings
      const nonEmptyPortfolios = portfolios.filter(
        (p) => parseFloat(p.native.balance) > 0 || p.tokens.filter((t) => !t.isSpam).length > 0
      );

      // If all empty, return all anyway
      const finalPortfolios = nonEmptyPortfolios.length > 0 ? nonEmptyPortfolios : portfolios.slice(0, 1);

      const totalUsd = finalPortfolios.reduce((sum, p) => sum + p.totalUsd, 0);

      return { address, chains: finalPortfolios, totalUsd };
    });

    return NextResponse.json(result);
  } catch (e) {
    console.error('Wallet API error:', e);
    return NextResponse.json({ error: 'Failed to fetch wallet data' }, { status: 500 });
  }
}

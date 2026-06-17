import { AssetHolding, NftCollection, Portfolio, EVM_CHAINS, ChainInfo } from './types';
import { getEvmTokenBalances, getEvmNativeBalance, getEvmNfts } from '../providers/moralis';
import { satsToBtc } from '../format';

const ETH_PRICE_COIN_IDS: Record<number, string> = {
  1: 'ethereum',
  8453: 'ethereum',
  42161: 'ethereum',
  10: 'ethereum',
  56: 'binancecoin',
  137: 'matic-network',
  43114: 'avalanche-2',
};

// WEI to ETH
function weiToEth(wei: string, decimals = 18): number {
  const val = BigInt(wei || '0');
  const divisor = BigInt(10 ** decimals);
  const whole = Number(val / divisor);
  const frac = Number(val % divisor) / 10 ** decimals;
  return whole + frac;
}

export async function getEvmPortfolio(
  address: string,
  chainId: number,
  nativePriceUsd?: number
): Promise<Portfolio> {
  const chain = EVM_CHAINS.find((c) => c.id === chainId) ?? EVM_CHAINS[0];

  const [tokensRaw, nativeRaw, nftsRaw] = await Promise.allSettled([
    getEvmTokenBalances(address, chainId),
    getEvmNativeBalance(address, chainId),
    getEvmNfts(address, chainId),
  ]);

  const tokens = tokensRaw.status === 'fulfilled' ? tokensRaw.value : [];
  const nativeBalance = nativeRaw.status === 'fulfilled' && nativeRaw.value
    ? weiToEth(nativeRaw.value.balance)
    : 0;
  const nftsRawResult = nftsRaw.status === 'fulfilled' ? nftsRaw.value : [];

  const nativeHolding: AssetHolding = {
    symbol: chain.nativeSymbol,
    name: chain.name,
    balance: nativeBalance.toFixed(6),
    usdPrice: nativePriceUsd,
    usdValue: nativePriceUsd ? nativeBalance * nativePriceUsd : undefined,
  };

  const tokenHoldings: AssetHolding[] = tokens.map((t) => {
    const rawBalance = parseFloat(t.balance || '0') / Math.pow(10, t.decimals || 18);
    return {
      symbol: t.symbol,
      name: t.name,
      logo: t.logo,
      balance: rawBalance.toString(),
      usdPrice: t.usd_price,
      usdValue: t.usd_value,
      contractAddress: t.token_address,
      isSpam: t.possible_spam,
    };
  });

  // Group NFTs by collection
  const nftMap = new Map<string, NftCollection>();
  for (const n of nftsRawResult) {
    const key = n.token_address;
    const existing = nftMap.get(key);
    if (existing) {
      existing.count += parseInt(n.amount || '1', 10);
    } else {
      nftMap.set(key, {
        name: n.name || n.symbol || 'Unknown Collection',
        count: parseInt(n.amount || '1', 10),
        contractAddress: n.token_address,
      });
    }
  }

  const legitimateTokens = tokenHoldings.filter((t) => !t.isSpam);
  const tokenUsd = legitimateTokens.reduce((sum, t) => sum + (t.usdValue || 0), 0);
  const totalUsd = (nativeHolding.usdValue || 0) + tokenUsd;

  return {
    address,
    chain: chainId,
    chainName: chain.name,
    native: nativeHolding,
    tokens: tokenHoldings,
    nfts: Array.from(nftMap.values()),
    totalUsd,
  };
}

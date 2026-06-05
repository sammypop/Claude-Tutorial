import { Portfolio } from './types';
import { getBitcoinAddressStats, getBtcBalance } from '../providers/bitcoin';
import { getSimplePrice } from '../providers/coingecko';

export async function getBitcoinPortfolio(address: string): Promise<Portfolio> {
  const [statsResult, priceResult] = await Promise.allSettled([
    getBitcoinAddressStats(address),
    getSimplePrice('bitcoin'),
  ]);

  const stats = statsResult.status === 'fulfilled' ? statsResult.value : null;
  const btcPrice = priceResult.status === 'fulfilled' && priceResult.value
    ? priceResult.value.usd
    : undefined;

  const btcBalance = stats ? getBtcBalance(stats) : 0;

  return {
    address,
    chain: 'bitcoin',
    chainName: 'Bitcoin',
    native: {
      symbol: 'BTC',
      name: 'Bitcoin',
      balance: btcBalance.toFixed(8),
      usdPrice: btcPrice,
      usdValue: btcPrice ? btcBalance * btcPrice : undefined,
    },
    tokens: [],
    nfts: [],
    totalUsd: btcPrice ? btcBalance * btcPrice : 0,
  };
}

import { AssetHolding, Portfolio } from './types';
import { SOLANA_CHAIN } from './registry';
import { getSolanaTokens, getSolanaBalance } from '../providers/moralis';
import { getSimplePrice } from '../providers/coingecko';

export async function getSolanaPortfolio(address: string): Promise<Portfolio> {
  const [tokensResult, balanceResult, solPriceResult] = await Promise.allSettled([
    getSolanaTokens(address),
    getSolanaBalance(address),
    getSimplePrice('solana'),
  ]);

  const tokens = tokensResult.status === 'fulfilled' ? tokensResult.value : [];
  const solBalance = balanceResult.status === 'fulfilled' && balanceResult.value
    ? parseFloat(balanceResult.value.solana)
    : 0;
  const solPrice = solPriceResult.status === 'fulfilled' && solPriceResult.value
    ? solPriceResult.value.usd
    : undefined;

  const native: AssetHolding = {
    symbol: 'SOL',
    name: 'Solana',
    balance: solBalance.toFixed(6),
    usdPrice: solPrice,
    usdValue: solPrice ? solBalance * solPrice : undefined,
  };

  const tokenHoldings: AssetHolding[] = tokens.map((t) => {
    const rawBalance = parseFloat(t.amount || '0') / Math.pow(10, t.decimals || 9);
    return {
      symbol: t.symbol,
      name: t.name,
      logo: t.logo,
      balance: rawBalance.toString(),
      usdPrice: t.usd_price,
      usdValue: t.usd_value,
      contractAddress: t.mint,
      isSpam: t.possible_spam,
    };
  });

  const legitimateTokens = tokenHoldings.filter((t) => !t.isSpam);
  const tokenUsd = legitimateTokens.reduce((sum, t) => sum + (t.usdValue || 0), 0);
  const totalUsd = (native.usdValue || 0) + tokenUsd;

  return {
    address,
    chain: 'solana',
    chainName: 'Solana',
    native,
    tokens: tokenHoldings,
    nfts: [],
    totalUsd,
  };
}

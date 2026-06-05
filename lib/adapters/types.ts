export type ChainId = 'bitcoin' | 'solana' | number;

export interface AssetHolding {
  symbol: string;
  name: string;
  logo?: string;
  balance: string;
  usdPrice?: number;
  usdValue?: number;
  contractAddress?: string;
  isSpam?: boolean;
}

export interface NftCollection {
  name: string;
  count: number;
  thumbnail?: string;
  contractAddress?: string;
}

export interface Portfolio {
  address: string;
  chain: ChainId;
  chainName: string;
  native: AssetHolding;
  tokens: AssetHolding[];
  nfts?: NftCollection[];
  totalUsd: number;
}

export interface MultiChainPortfolio {
  address: string;
  chains: Portfolio[];
  totalUsd: number;
}

export interface TopHolder {
  address: string;
  balance: string;
  pct: number;
}

export interface SecurityFlag {
  id: string;
  label: string;
  severity: 'info' | 'warn' | 'danger';
}

export interface SecurityReport {
  score: number;
  level: 'low' | 'medium' | 'high';
  flags: SecurityFlag[];
  isHoneypot?: boolean;
  buyTax?: number;
  sellTax?: number;
  ownershipRenounced?: boolean;
  mintable?: boolean;
  lpLocked?: boolean;
  isOpenSource?: boolean;
}

export interface TokenReport {
  address: string;
  chain: ChainId;
  chainName: string;
  name: string;
  symbol: string;
  decimals: number;
  logo?: string;
  priceUsd?: number;
  priceChange24h?: number;
  marketCapUsd?: number;
  fdvUsd?: number;
  volume24hUsd?: number;
  liquidityUsd?: number;
  circulatingSupply?: string;
  totalSupply?: string;
  holderCount?: number;
  topHolders: TopHolder[];
  verified: boolean;
  contractName?: string;
  compilerVersion?: string;
  creationDate?: string;
  security: SecurityReport;
  links?: {
    website?: string;
    explorer: string;
    dex?: string;
  };
}

export interface DetectResult {
  type: 'wallet' | 'contract' | 'unknown';
  addressType: 'evm' | 'solana' | 'bitcoin';
  chains: ChainInfo[];
  isAmbiguous: boolean;
}

export interface ChainInfo {
  id: ChainId;
  name: string;
  shortName: string;
  nativeSymbol: string;
  explorerUrl: string;
  color: string;
}

export const EVM_CHAINS: ChainInfo[] = [
  { id: 1,     name: 'Ethereum',   shortName: 'ETH', nativeSymbol: 'ETH',  explorerUrl: 'https://etherscan.io',   color: '#627EEA' },
  { id: 56,    name: 'BNB Chain',  shortName: 'BSC', nativeSymbol: 'BNB',  explorerUrl: 'https://bscscan.com',    color: '#F3BA2F' },
  { id: 137,   name: 'Polygon',    shortName: 'POL', nativeSymbol: 'POL',  explorerUrl: 'https://polygonscan.com',color: '#8247E5' },
  { id: 8453,  name: 'Base',       shortName: 'BASE',nativeSymbol: 'ETH',  explorerUrl: 'https://basescan.org',   color: '#0052FF' },
  { id: 42161, name: 'Arbitrum',   shortName: 'ARB', nativeSymbol: 'ETH',  explorerUrl: 'https://arbiscan.io',    color: '#28A0F0' },
  { id: 10,    name: 'Optimism',   shortName: 'OP',  nativeSymbol: 'ETH',  explorerUrl: 'https://optimistic.etherscan.io', color: '#FF0420' },
  { id: 43114, name: 'Avalanche',  shortName: 'AVAX',nativeSymbol: 'AVAX', explorerUrl: 'https://snowtrace.io',   color: '#E84142' },
];

export const CHAIN_COINGECKO_PLATFORM: Record<number, string> = {
  1: 'ethereum',
  56: 'binance-smart-chain',
  137: 'polygon-pos',
  8453: 'base',
  42161: 'arbitrum-one',
  10: 'optimistic-ethereum',
  43114: 'avalanche',
};

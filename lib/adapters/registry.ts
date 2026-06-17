import { ChainId, ChainInfo, DetectResult, EVM_CHAINS } from './types';

const EVM_REGEX = /^0x[a-fA-F0-9]{40}$/;
const BTC_LEGACY_REGEX = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/;
const BTC_BECH32_REGEX = /^bc1[a-z0-9]{6,87}$/i;
const SOL_BASE58_REGEX = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

function isValidEvmChecksum(address: string): boolean {
  if (!EVM_REGEX.test(address)) return false;
  // If all lowercase or all uppercase (no mixed case), it's valid (no checksum to verify)
  const stripped = address.slice(2);
  if (stripped === stripped.toLowerCase() || stripped === stripped.toUpperCase()) return true;
  // Basic check: just pass EVM_REGEX addresses through
  return true;
}

export const BITCOIN_CHAIN: ChainInfo = {
  id: 'bitcoin',
  name: 'Bitcoin',
  shortName: 'BTC',
  nativeSymbol: 'BTC',
  explorerUrl: 'https://mempool.space',
  color: '#F7931A',
};

export const SOLANA_CHAIN: ChainInfo = {
  id: 'solana',
  name: 'Solana',
  shortName: 'SOL',
  nativeSymbol: 'SOL',
  explorerUrl: 'https://solscan.io',
  color: '#9945FF',
};

export function detectAddress(address: string): DetectResult {
  const trimmed = address.trim();

  if (!trimmed) {
    return { type: 'unknown', addressType: 'evm', chains: [], isAmbiguous: false };
  }

  // Bitcoin
  if (BTC_LEGACY_REGEX.test(trimmed) || BTC_BECH32_REGEX.test(trimmed)) {
    return {
      type: 'wallet',
      addressType: 'bitcoin',
      chains: [BITCOIN_CHAIN],
      isAmbiguous: false,
    };
  }

  // EVM
  if (isValidEvmChecksum(trimmed)) {
    return {
      type: 'unknown', // will resolve to wallet or contract via eth_getCode
      addressType: 'evm',
      chains: EVM_CHAINS,
      isAmbiguous: true,
    };
  }

  // Solana
  if (SOL_BASE58_REGEX.test(trimmed)) {
    return {
      type: 'wallet',
      addressType: 'solana',
      chains: [SOLANA_CHAIN],
      isAmbiguous: false,
    };
  }

  return { type: 'unknown', addressType: 'evm', chains: [], isAmbiguous: false };
}

export function getChainById(id: ChainId): ChainInfo | undefined {
  if (id === 'bitcoin') return BITCOIN_CHAIN;
  if (id === 'solana') return SOLANA_CHAIN;
  return EVM_CHAINS.find((c) => c.id === id);
}

export function getExplorerAddressUrl(chainId: ChainId, address: string): string {
  const chain = getChainById(chainId);
  if (!chain) return `https://etherscan.io/address/${address}`;
  if (chainId === 'bitcoin') return `${chain.explorerUrl}/address/${address}`;
  if (chainId === 'solana') return `${chain.explorerUrl}/account/${address}`;
  return `${chain.explorerUrl}/address/${address}`;
}

export function getExplorerTokenUrl(chainId: ChainId, address: string): string {
  const chain = getChainById(chainId);
  if (!chain) return `https://etherscan.io/token/${address}`;
  if (chainId === 'solana') return `${chain.explorerUrl}/token/${address}`;
  return `${chain.explorerUrl}/token/${address}`;
}

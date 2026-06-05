import { SecurityReport, SecurityFlag } from './types';
import { GoPlusTokenData } from '../providers/goplus';

function flag(id: string, label: string, severity: SecurityFlag['severity']): SecurityFlag {
  return { id, label, severity };
}

export function computeSecurityReport(data: GoPlusTokenData | null): SecurityReport {
  if (!data) {
    return {
      score: 50,
      level: 'medium',
      flags: [flag('no_data', 'Security data unavailable', 'warn')],
    };
  }

  let score = 100;
  const flags: SecurityFlag[] = [];

  const isHoneypot = data.is_honeypot === '1';
  const cannotSellAll = data.cannot_sell_all === '1';
  const ownerCanMint = data.is_mintable === '1';
  const ownershipRenounced =
    !data.owner_address || data.owner_address === '0x0000000000000000000000000000000000000000';
  const isOpenSource = data.is_open_source === '1';
  const isBlacklisted = data.is_blacklisted === '1';
  const tradingCooldown = data.trading_cooldown === '1';
  const transferPausable = data.transfer_pausable === '1';
  const buyTax = data.buy_tax ? parseFloat(data.buy_tax) * 100 : 0;
  const sellTax = data.sell_tax ? parseFloat(data.sell_tax) * 100 : 0;

  // LP lock: check if any LP provider has locked tokens
  const lpHolders = data.lp_holders || [];
  const lpLocked = lpHolders.some((h) => h.is_locked === 1);

  if (isHoneypot) {
    score -= 100;
    flags.push(flag('honeypot', 'Honeypot — tokens cannot be sold', 'danger'));
  }
  if (cannotSellAll) {
    score -= 60;
    flags.push(flag('cannot_sell_all', 'Cannot sell all tokens in one transaction', 'danger'));
  }
  if (!isOpenSource) {
    score -= 20;
    flags.push(flag('not_open_source', 'Contract source code is not verified/open source', 'warn'));
  }
  if (ownerCanMint) {
    score -= 25;
    flags.push(flag('mintable', 'Owner can mint unlimited new tokens (inflation risk)', 'danger'));
  }
  if (!ownershipRenounced) {
    score -= 10;
    flags.push(flag('ownership_not_renounced', 'Contract ownership not renounced', 'warn'));
  }
  if (buyTax > 10) {
    score -= 15;
    flags.push(flag('high_buy_tax', `High buy tax: ${buyTax.toFixed(1)}%`, 'warn'));
  } else if (buyTax > 0) {
    flags.push(flag('buy_tax', `Buy tax: ${buyTax.toFixed(1)}%`, 'info'));
  }
  if (sellTax > 10) {
    score -= 15;
    flags.push(flag('high_sell_tax', `High sell tax: ${sellTax.toFixed(1)}%`, 'warn'));
  } else if (sellTax > 0) {
    flags.push(flag('sell_tax', `Sell tax: ${sellTax.toFixed(1)}%`, 'info'));
  }
  if (tradingCooldown) {
    score -= 15;
    flags.push(flag('trading_cooldown', 'Trading cooldown restriction enforced', 'warn'));
  }
  if (isBlacklisted) {
    score -= 15;
    flags.push(flag('blacklist', 'Contract has blacklist functionality', 'warn'));
  }
  if (transferPausable) {
    score -= 15;
    flags.push(flag('transfer_pausable', 'Contract owner can pause transfers', 'warn'));
  }
  if (!lpLocked && lpHolders.length > 0) {
    score -= 15;
    flags.push(flag('lp_not_locked', 'Liquidity pool is not locked', 'warn'));
  }

  if (ownershipRenounced) {
    flags.push(flag('ownership_renounced', 'Ownership renounced', 'info'));
  }
  if (lpLocked && lpHolders.length > 0) {
    flags.push(flag('lp_locked', 'Liquidity pool is locked', 'info'));
  }
  if (isOpenSource) {
    flags.push(flag('open_source', 'Contract source code is verified', 'info'));
  }

  const clampedScore = Math.max(0, Math.min(100, score));
  const level: SecurityReport['level'] =
    clampedScore >= 70 ? 'low' : clampedScore >= 40 ? 'medium' : 'high';

  return {
    score: clampedScore,
    level,
    flags,
    isHoneypot,
    buyTax: buyTax || undefined,
    sellTax: sellTax || undefined,
    ownershipRenounced,
    mintable: ownerCanMint,
    lpLocked: lpLocked || undefined,
    isOpenSource,
  };
}

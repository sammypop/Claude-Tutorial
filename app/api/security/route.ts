import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { detectAddress } from '@/lib/adapters/registry';
import { withCache, TTL } from '@/lib/cache';
import { getEvmTokenSecurity, getSolanaTokenSecurity } from '@/lib/providers/goplus';
import { computeSecurityReport } from '@/lib/adapters/security';
import { SecurityReport } from '@/lib/adapters/types';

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
  const chainId = chain ? parseInt(chain, 10) : 1;

  const cacheKey = `security:${address}:${chainId}`;

  try {
    const result = await withCache<SecurityReport>(cacheKey, TTL.TOKEN, async () => {
      if (detection.addressType === 'solana') {
        const data = await getSolanaTokenSecurity(address);
        return computeSecurityReport(data);
      }
      const data = await getEvmTokenSecurity(chainId, address);
      return computeSecurityReport(data);
    });

    return NextResponse.json(result);
  } catch (e) {
    console.error('Security API error:', e);
    return NextResponse.json({ error: 'Failed to fetch security data' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { detectAddress } from '@/lib/adapters/registry';
import { isContract } from '@/lib/providers/etherscan';

const schema = z.object({ address: z.string().min(1) });

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { address } = schema.parse(body);

    const detection = detectAddress(address);

    if (detection.addressType === 'evm' && detection.chains.length > 0) {
      // Check if it's a contract on Ethereum (chainId 1)
      try {
        const contract = await isContract(1, address);
        if (contract) {
          return NextResponse.json({ ...detection, type: 'contract' });
        } else {
          return NextResponse.json({ ...detection, type: 'wallet' });
        }
      } catch {
        // If we can't check, default to unknown
        return NextResponse.json({ ...detection, type: 'unknown' });
      }
    }

    return NextResponse.json(detection);
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid address' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Detection failed' }, { status: 500 });
  }
}

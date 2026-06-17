'use client';

import { useState } from 'react';
import { Copy, Check, ExternalLink } from 'lucide-react';
import { shortenAddress } from '@/lib/format';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface AddressDisplayProps {
  address: string;
  explorerUrl?: string;
  className?: string;
  chars?: number;
  showFull?: boolean;
}

export function AddressDisplay({
  address,
  explorerUrl,
  className,
  chars = 6,
  showFull = false,
}: AddressDisplayProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="font-mono text-sm cursor-default">
            {showFull ? address : shortenAddress(address, chars)}
          </span>
        </TooltipTrigger>
        <TooltipContent>
          <span className="font-mono text-xs">{address}</span>
        </TooltipContent>
      </Tooltip>

      <button
        onClick={copy}
        className="text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Copy address"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-green-500" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </button>

      {explorerUrl && (
        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="View on explorer"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
    </span>
  );
}

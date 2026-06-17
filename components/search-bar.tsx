'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight, Clock, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { detectAddress } from '@/lib/adapters/registry';

const STORAGE_KEY = 'chain_intel_recent';
const MAX_RECENT = 8;

function loadRecent(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveRecent(address: string) {
  const recent = loadRecent().filter((a) => a !== address);
  recent.unshift(address);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recent.slice(0, MAX_RECENT)));
}

interface SearchBarProps {
  defaultValue?: string;
  size?: 'lg' | 'md';
}

export function SearchBar({ defaultValue = '', size = 'lg' }: SearchBarProps) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const [recent, setRecent] = useState<string[]>([]);
  const [showRecent, setShowRecent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRecent(loadRecent());
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowRecent(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleSubmit(addr?: string) {
    const address = (addr || value).trim();
    if (!address) return;

    const detection = detectAddress(address);
    if (detection.chains.length === 0) {
      setError('Unrecognized address format. Please enter a valid EVM, Solana, or Bitcoin address.');
      return;
    }

    setError('');
    setLoading(true);
    saveRecent(address);
    setShowRecent(false);

    // Determine route: EVM addresses with bytecode → token, else wallet
    // We optimistically route; the page can refine
    if (detection.addressType === 'evm') {
      try {
        const res = await fetch('/api/detect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.type === 'contract') {
            router.push(`/token/${address}`);
            return;
          }
        }
      } catch {
        // fallback to wallet
      }
      router.push(`/wallet/${address}`);
      return;
    }

    if (detection.addressType === 'solana' || detection.addressType === 'bitcoin') {
      router.push(`/wallet/${address}`);
    }
  }

  const isLg = size === 'lg';

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`flex items-center gap-2 rounded-xl border border-border bg-card px-4 ${
          isLg ? 'py-4' : 'py-2'
        } shadow-lg focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/30 transition-all`}
      >
        <Search className={`shrink-0 text-muted-foreground ${isLg ? 'h-5 w-5' : 'h-4 w-4'}`} />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(''); }}
          onFocus={() => setShowRecent(recent.length > 0)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit(); }}
          placeholder="Paste any wallet or token address…"
          className={`flex-1 bg-transparent outline-none placeholder:text-muted-foreground/60 font-mono ${
            isLg ? 'text-base' : 'text-sm'
          }`}
          aria-label="Search address"
          spellCheck={false}
          autoComplete="off"
        />
        {value && (
          <button
            onClick={() => { setValue(''); setError(''); inputRef.current?.focus(); }}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Clear"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <Button
          onClick={() => handleSubmit()}
          disabled={!value.trim() || loading}
          size={isLg ? 'default' : 'sm'}
          className="shrink-0"
          aria-label="Search"
        >
          {loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
          <span className={isLg ? '' : 'sr-only'}>Search</span>
        </Button>
      </div>

      {error && (
        <p className="mt-2 text-sm text-destructive">{error}</p>
      )}

      {showRecent && recent.length > 0 && (
        <div className="absolute z-50 mt-1 w-full rounded-xl border border-border bg-popover shadow-xl">
          <div className="px-3 py-2 text-xs font-medium text-muted-foreground flex items-center gap-1.5">
            <Clock className="h-3 w-3" /> Recent searches
          </div>
          {recent.map((addr) => (
            <button
              key={addr}
              className="w-full px-3 py-2 text-left text-sm font-mono hover:bg-accent transition-colors truncate"
              onClick={() => { setValue(addr); handleSubmit(addr); }}
            >
              {addr}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

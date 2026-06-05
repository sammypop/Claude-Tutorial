'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, ShieldCheck, ShieldAlert, ShieldX, Info, AlertTriangle, XCircle } from 'lucide-react';
import { SecurityReport, SecurityFlag } from '@/lib/adapters/types';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

function FlagIcon({ severity }: { severity: SecurityFlag['severity'] }) {
  if (severity === 'danger') return <XCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />;
  if (severity === 'warn') return <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-yellow-400" />;
  return <Info className="h-3.5 w-3.5 shrink-0 text-blue-400" />;
}

function ScoreGauge({ score }: { score: number }) {
  const color = score >= 70 ? '#22c55e' : score >= 40 ? '#eab308' : '#ef4444';
  const pct = score / 100;
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct);
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" className="shrink-0">
      <circle cx="36" cy="36" r={r} fill="none" stroke="#1e293b" strokeWidth="8" />
      <circle
        cx="36"
        cy="36"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
      />
      <text x="36" y="40" textAnchor="middle" fill={color} fontSize="16" fontWeight="bold">
        {score}
      </text>
    </svg>
  );
}

interface RiskBadgeProps {
  security: SecurityReport;
  className?: string;
}

export function RiskBadge({ security, className }: RiskBadgeProps) {
  const [expanded, setExpanded] = useState(false);

  const levelConfig = {
    low: { label: 'Low Risk', variant: 'success' as const, Icon: ShieldCheck },
    medium: { label: 'Medium Risk', variant: 'warning' as const, Icon: ShieldAlert },
    high: { label: 'High Risk', variant: 'danger' as const, Icon: ShieldX },
  }[security.level];

  const { Icon } = levelConfig;

  return (
    <Card className={cn('', className)}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <ScoreGauge score={security.score} />
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Security Score</p>
              <Badge variant={levelConfig.variant} className="gap-1.5 text-sm px-3 py-1">
                <Icon className="h-3.5 w-3.5" />
                {levelConfig.label}
              </Badge>
              {security.isHoneypot && (
                <p className="mt-1.5 text-xs font-semibold text-red-400 flex items-center gap-1">
                  <XCircle className="h-3.5 w-3.5" /> HONEYPOT DETECTED
                </p>
              )}
            </div>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors shrink-0"
            aria-expanded={expanded}
          >
            {security.flags.length} flags
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {expanded && (
          <div className="mt-4 space-y-2 border-t border-border pt-4">
            {security.flags.length === 0 ? (
              <p className="text-sm text-muted-foreground">No flags detected.</p>
            ) : (
              security.flags.map((flag) => (
                <div key={flag.id} className="flex items-start gap-2">
                  <FlagIcon severity={flag.severity} />
                  <span className="text-sm">{flag.label}</span>
                </div>
              ))
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

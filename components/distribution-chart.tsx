'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TopHolder } from '@/lib/adapters/types';
import { shortenAddress } from '@/lib/format';

const COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b',
  '#10b981', '#06b6d4', '#f97316', '#84cc16',
  '#6366f1', '#14b8a6',
];

interface DistributionChartProps {
  holders: TopHolder[];
  totalSupply?: string;
}

export function DistributionChart({ holders, totalSupply }: DistributionChartProps) {
  if (!holders.length) {
    return (
      <div className="flex h-40 items-center justify-center text-muted-foreground text-sm">
        No holder data available
      </div>
    );
  }

  const top10 = holders.slice(0, 10);
  const top10Pct = top10.reduce((sum, h) => sum + h.pct, 0);
  const otherPct = Math.max(0, 100 - top10Pct);

  const data = [
    ...top10.map((h, i) => ({
      name: shortenAddress(h.address, 4),
      value: Math.round(h.pct * 100) / 100,
      fullAddress: h.address,
    })),
    ...(otherPct > 0.01 ? [{ name: 'Others', value: Math.round(otherPct * 100) / 100, fullAddress: '' }] : []),
  ];

  const dangerousConcentration = top10Pct > 50;

  return (
    <div className="space-y-4">
      {dangerousConcentration && (
        <div className="rounded-lg bg-yellow-500/10 border border-yellow-500/30 px-3 py-2 text-sm text-yellow-400">
          ⚠️ Top 10 holders control {top10Pct.toFixed(1)}% of supply
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => [`${Number(value).toFixed(2)}%`, 'Share']}
              contentStyle={{
                backgroundColor: 'hsl(222 47% 9%)',
                border: '1px solid hsl(217 33% 17%)',
                borderRadius: '8px',
                color: 'hsl(210 40% 98%)',
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground text-xs">
                <th className="pb-2 text-left font-medium">#</th>
                <th className="pb-2 text-left font-medium">Address</th>
                <th className="pb-2 text-right font-medium">Share</th>
              </tr>
            </thead>
            <tbody>
              {top10.map((h, i) => (
                <tr key={h.address} className="border-b border-border/50">
                  <td className="py-1.5 text-muted-foreground">{i + 1}</td>
                  <td className="py-1.5">
                    <span
                      className="font-mono text-xs"
                      style={{ color: COLORS[i] }}
                    >
                      {shortenAddress(h.address, 6)}
                    </span>
                  </td>
                  <td className="py-1.5 text-right font-mono">{h.pct.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

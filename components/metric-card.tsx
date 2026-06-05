import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  label: string;
  value?: string;
  subvalue?: string;
  loading?: boolean;
  icon?: React.ReactNode;
  className?: string;
  valueClassName?: string;
}

export function MetricCard({
  label,
  value,
  subvalue,
  loading,
  icon,
  className,
  valueClassName,
}: MetricCardProps) {
  return (
    <Card className={cn('', className)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
          {icon && <span className="text-muted-foreground">{icon}</span>}
        </div>
        {loading ? (
          <div className="mt-2 space-y-1.5">
            <Skeleton className="h-7 w-28" />
            {subvalue !== undefined && <Skeleton className="h-4 w-20" />}
          </div>
        ) : (
          <div className="mt-1.5">
            <p className={cn('text-xl font-bold', valueClassName)}>
              {value ?? '—'}
            </p>
            {subvalue && (
              <p className="mt-0.5 text-xs text-muted-foreground">{subvalue}</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import { cn } from '@/lib/cn';

type Props = {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  tone?: 'default' | 'warn';
};

export function StatTile({ label, value, hint, tone = 'default' }: Props) {
  return (
    <div className="rounded-card border border-line bg-surface p-5">
      <p className="text-[12px] font-semibold text-ink-2">{label}</p>
      <p className={cn('num mt-2 text-[28px] font-bold leading-[32px] text-ink')}>{value}</p>
      {hint ? (
        <p className={cn('mt-1 text-[12px]', tone === 'warn' ? 'text-warn font-semibold' : 'text-ink-2')}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

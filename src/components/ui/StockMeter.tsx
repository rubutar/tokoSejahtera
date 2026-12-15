import { cn } from '@/lib/cn';
import { segmenTerisi, statusStok } from '@/lib/stokStatus';

type Props = {
  stok: number;
  minimum: number;
  satuan: string;
};

export function StockMeter({ stok, minimum, satuan }: Props) {
  const status = statusStok(stok, minimum);
  const filled = segmenTerisi(stok, minimum);
  const ariaLabel = `Stok ${status.toLowerCase()}, ${stok} dari minimum ${minimum}`;

  const segColor =
    status === 'Menipis' ? 'bg-warn' : status === 'Habis' ? 'bg-danger' : 'bg-seg-on';

  const textColor =
    status === 'Habis'
      ? 'text-danger font-semibold'
      : status === 'Menipis'
        ? 'text-warn font-semibold'
        : 'text-ink-2';

  return (
    <div className="inline-flex items-center gap-3" aria-label={ariaLabel} role="img">
      <div className="flex items-center gap-[3px]">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn(
              'block h-[14px] w-[6px] rounded-[1px]',
              i < filled ? segColor : 'bg-seg-off',
            )}
          />
        ))}
      </div>
      <span className={cn('text-[13.5px]', textColor)}>{status}</span>
      <span className="num text-[12.5px] text-ink-3">
        {stok} / {minimum} {satuan}
      </span>
    </div>
  );
}

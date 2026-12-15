import { tanggalLengkap } from '@/lib/format';
import { cn } from '@/lib/cn';

export type Crumb = { label: string; href?: string };

type Props = {
  crumbs?: Crumb[];
  title: string;
  subtitle?: string;
  subtitleTone?: 'default' | 'warn';
  right?: React.ReactNode;
};

export function PageHeader({ crumbs, title, subtitle, subtitleTone = 'default', right }: Props) {
  return (
    <header className="mb-6">
      <div className="flex items-center justify-between text-[12.5px] text-ink-2">
        <nav aria-label="Breadcrumb">
          {crumbs?.length ? (
            <ol className="flex items-center gap-1">
              {crumbs.map((c, i) => (
                <li key={i} className="flex items-center gap-1">
                  {c.href ? (
                    <a href={c.href} className="hover:text-ink">
                      {c.label}
                    </a>
                  ) : (
                    <span>{c.label}</span>
                  )}
                  {i < crumbs.length - 1 ? <span className="text-ink-3">/</span> : null}
                </li>
              ))}
            </ol>
          ) : null}
        </nav>
        <p>{tanggalLengkap(new Date())}</p>
      </div>
      <div className="mt-3 flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[26px] font-bold leading-[32px] text-ink">{title}</h1>
          {subtitle ? (
            <p
              className={cn(
                'mt-1 text-[13.5px]',
                subtitleTone === 'warn' ? 'text-warn font-semibold' : 'text-ink-2',
              )}
            >
              {subtitle}
            </p>
          ) : null}
        </div>
        {right ? <div className="flex items-center gap-2">{right}</div> : null}
      </div>
    </header>
  );
}

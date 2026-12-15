import { TriangleAlert } from 'lucide-react';

type Props = {
  title: string;
  description?: string;
};

export function Banner({ title, description }: Props) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-[6px] border border-danger-line bg-danger-bg p-3"
    >
      <TriangleAlert size={16} strokeWidth={1.75} className="mt-0.5 text-danger" />
      <div>
        <p className="text-[13px] font-semibold text-danger">{title}</p>
        {description ? (
          <p className="text-[12.5px] text-ink-2">{description}</p>
        ) : null}
      </div>
    </div>
  );
}

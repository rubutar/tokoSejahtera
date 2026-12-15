'use client';

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

type Point = {
  periode: string;
  aktual: number | null;
  n3: number | null;
  n5: number | null;
};

export function ForecastChart({ data }: { data: Point[] }) {
  return (
    <div className="h-[360px] w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
          <CartesianGrid vertical={false} stroke="var(--line-soft)" />
          <XAxis
            dataKey="periode"
            tick={{ fontSize: 12, fill: 'var(--text-2)', fontFamily: 'var(--font-mono)' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: 'var(--text-2)', fontFamily: 'var(--font-mono)' }}
            tickLine={false}
            axisLine={{ stroke: 'var(--line-soft)' }}
          />
          <Tooltip />
          <Legend verticalAlign="top" align="left" height={28} iconType="plainline" />
          <Line
            type="monotone"
            dataKey="aktual"
            name="Aktual"
            stroke="var(--text)"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="n3"
            name="Ramalan n = 3"
            stroke="var(--warn)"
            strokeWidth={1.5}
            strokeDasharray="4 3"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="n5"
            name="Ramalan n = 5"
            stroke="var(--seg-on)"
            strokeWidth={1.5}
            strokeDasharray="2 3"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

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

type Point = Record<string, number | string>;

export function RingkasanChart({
  data,
  seriesNames,
}: {
  data: Point[];
  seriesNames: string[];
}) {
  const colors = [
    'var(--chart-1)',
    'var(--chart-2)',
    'var(--chart-3)',
    'var(--chart-4)',
    'var(--chart-5)',
  ];
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 20, bottom: 0, left: -10 }}>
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
          <Legend
            verticalAlign="bottom"
            align="center"
            iconType="plainline"
            wrapperStyle={{ paddingTop: 8, fontSize: 12 }}
          />
          {seriesNames.map((name, i) => (
            <Line
              key={name}
              type="monotone"
              dataKey={name}
              stroke={colors[i % colors.length]}
              strokeWidth={1.75}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

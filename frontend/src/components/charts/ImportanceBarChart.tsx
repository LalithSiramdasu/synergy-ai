import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { FeatureContribution } from '../../types/api';

export const ImportanceBarChart = ({ data }: { data: FeatureContribution[] }) => {
  const prepared = data
    .slice()
    .sort((a, b) => Math.abs(b.value ?? 0) - Math.abs(a.value ?? 0))
    .slice(0, 15)
    .map((item) => ({
      name: item.short_label || item.label || item.feature,
      value: Number(item.value ?? 0)
    }));

  return (
    <div className="h-96 w-full">
      <ResponsiveContainer>
        <BarChart
          data={prepared}
          layout="vertical"
          margin={{ top: 10, right: 20, left: 12, bottom: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis type="number" stroke="#cbd5e1" />
          <YAxis dataKey="name" type="category" stroke="#cbd5e1" width={170} />
          <Tooltip
            contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 12 }}
          />
          <Bar dataKey="value" fill="#818cf8" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

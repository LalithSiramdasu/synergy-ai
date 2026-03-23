import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import type { GroupedContribution } from '../../types/api';

export const GroupedBarChart = ({ data }: { data: GroupedContribution[] }) => {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 12, right: 24, left: 12, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis type="number" stroke="#cbd5e1" />
          <YAxis dataKey="group" type="category" stroke="#cbd5e1" width={140} />
          <Tooltip
            cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }}
            contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 12 }}
          />
          <ReferenceLine x={0} stroke="#94a3b8" />
          <Bar dataKey="net_value" fill="#60a5fa" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

interface BurnPoint {
  index: number;
  value: number;
}

export const BurnupBurndownChart = ({
  burnup = [],
  burndown = []
}: {
  burnup?: BurnPoint[];
  burndown?: BurnPoint[];
}) => {
  const merged = burnup.map((point, idx) => ({
    index: point.index,
    burnup: point.value,
    burndown: burndown[idx]?.value ?? null
  }));

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer>
        <LineChart data={merged} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="index" stroke="#cbd5e1" />
          <YAxis stroke="#cbd5e1" />
          <Tooltip
            contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 12 }}
          />
          <Legend />
          <Line type="monotone" dataKey="burnup" stroke="#60a5fa" strokeWidth={2.5} dot={false} />
          <Line type="monotone" dataKey="burndown" stroke="#f59e0b" strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

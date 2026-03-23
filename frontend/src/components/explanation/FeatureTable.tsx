import type { FeatureContribution } from '../../types/api';
import { formatNumber } from '../../utils/format';

export const FeatureTable = ({ features }: { features: FeatureContribution[] }) => {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10">
      <table className="w-full text-left text-sm text-slate-200">
        <thead className="bg-white/5 text-xs uppercase tracking-wider text-slate-300">
          <tr>
            <th className="px-3 py-2">Feature</th>
            <th className="px-3 py-2">Group</th>
            <th className="px-3 py-2">Value</th>
            <th className="px-3 py-2">Impact</th>
          </tr>
        </thead>
        <tbody>
          {features.map((item) => (
            <tr key={item.feature} className="border-t border-white/5">
              <td className="px-3 py-2">{item.short_label || item.label || item.feature}</td>
              <td className="px-3 py-2 text-slate-400">{item.group || '-'}</td>
              <td className="px-3 py-2">{formatNumber(item.value)}</td>
              <td className="px-3 py-2 text-slate-400">{item.impact_text || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

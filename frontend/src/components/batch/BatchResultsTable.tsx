import type { BatchResult } from '../../types/api';
import { formatNumber } from '../../utils/format';
import { BatchIcon, DrugIcon, DnaIcon, SparkIcon } from '../common/Icons';

export const BatchResultsTable = ({ rows }: { rows: BatchResult[] }) => {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10">
      <table className="w-full text-left text-sm text-slate-200">
        <thead className="bg-white/5 text-xs uppercase tracking-wide text-slate-300">
          <tr>
            <th className="px-3 py-2">Row</th>
            <th className="px-3 py-2 inline-flex items-center gap-1">
              <DrugIcon className="h-3.5 w-3.5" />
              Drug 1
            </th>
            <th className="px-3 py-2 inline-flex items-center gap-1">
              <BatchIcon className="h-3.5 w-3.5" />
              Drug 2
            </th>
            <th className="px-3 py-2 inline-flex items-center gap-1">
              <DnaIcon className="h-3.5 w-3.5" />
              Cell Line
            </th>
            <th className="px-3 py-2 inline-flex items-center gap-1">
              <SparkIcon className="h-3.5 w-3.5" />
              Score
            </th>
            <th className="px-3 py-2">Type</th>
            <th className="px-3 py-2">Top Drivers</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, 10).map((row) => (
            <tr
              key={`${row.source_row}-${row.drug1_id}-${row.drug2_id}`}
              className="border-t border-white/5"
            >
              <td className="px-3 py-2">{row.source_row}</td>
              <td className="px-3 py-2">{row.drug1_id}</td>
              <td className="px-3 py-2">{row.drug2_id}</td>
              <td className="px-3 py-2">{row.cell_line}</td>
              <td className="px-3 py-2">{formatNumber(row.score)}</td>
              <td className="px-3 py-2">{row.interpretation}</td>
              <td className="px-3 py-2 text-slate-400">
                {[row.top_feature_1, row.top_feature_2, row.top_feature_3]
                  .filter(Boolean)
                  .join(' • ') || '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

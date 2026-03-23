import { Card } from '../common/Card';
import { GroupedBarChart } from '../charts/GroupedBarChart';
import { ImportanceBarChart } from '../charts/ImportanceBarChart';
import { BurnupBurndownChart } from './BurnupBurndownChart';
import type { GlobalExplainResponse } from '../../types/api';

export const GlobalFeatureImportance = ({ data }: { data: GlobalExplainResponse }) => {
  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-xl font-semibold text-white">Top Global Feature Importance</h2>
        <p className="mt-1 text-sm text-slate-300">
          Most influential model-wide features ranked by magnitude.
        </p>
        <div className="mt-4">
          <ImportanceBarChart data={data.top_features || []} />
        </div>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold text-white">Grouped Contributions</h2>
        <div className="mt-4">
          <GroupedBarChart data={data.grouped_contributions || []} />
        </div>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold text-white">Burnup / Burndown Curve</h2>
        <div className="mt-4">
          <BurnupBurndownChart burnup={data.burnup} burndown={data.burndown} />
        </div>
      </Card>
    </div>
  );
};

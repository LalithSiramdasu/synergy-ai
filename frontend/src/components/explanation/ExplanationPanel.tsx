import { motion } from 'framer-motion';
import { Card } from '../common/Card';
import { GroupedBarChart } from '../charts/GroupedBarChart';
import { FeatureTable } from './FeatureTable';
import type { ExplanationResponse } from '../../types/api';

export const ExplanationPanel = ({ explanation }: { explanation: ExplanationResponse }) => {
  const topFeatures = explanation.top_features
    .slice()
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, 12);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {explanation.summary && (
        <Card>
          <h3 className="text-lg font-semibold text-white">{explanation.summary.headline}</h3>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-300">
            {explanation.summary.bullets?.map((bullet, idx) => (
              <li key={idx}>{bullet}</li>
            ))}
          </ul>
        </Card>
      )}

      {explanation.explanation_method !== 'shap' && (
        <p className="rounded-xl border border-amber-300/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
          Approximate explanation shown ({explanation.explanation_method.replaceAll('_', ' ')}).
        </p>
      )}

      <Card>
        <h3 className="text-lg font-semibold text-white">Grouped Contributions</h3>
        <GroupedBarChart data={explanation.grouped_contributions} />
      </Card>

      <Card>
        <h3 className="mb-3 text-lg font-semibold text-white">Top Feature Drivers</h3>
        <FeatureTable features={topFeatures} />
      </Card>
    </motion.div>
  );
};

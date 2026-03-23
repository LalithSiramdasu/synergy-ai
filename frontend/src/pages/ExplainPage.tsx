import { Helmet } from 'react-helmet-async';
import { Card } from '../components/common/Card';
import { Loader } from '../components/common/Loader';
import { PredictForm } from '../components/prediction/PredictForm';
import { ExplanationPanel } from '../components/explanation/ExplanationPanel';
import { useDrugs, useCellLines } from '../hooks/useDrugs';
import { useExplanation } from '../hooks/useExplanation';
import type { PredictionPayload } from '../types/api';

const fallbackCellLines = ['A375', 'MCF7', 'OVCAR-3', 'A549', '786-0', 'PC3', 'HCT116'];

export const ExplainPage = () => {
  const drugsQuery = useDrugs();
  const cellLinesQuery = useCellLines();
  const explanationMutation = useExplanation();

  const handleExplain = async (payload: PredictionPayload) => {
    await explanationMutation.mutateAsync(payload);
  };

  return (
    <div className="space-y-5">
      <Helmet>
        <title>SynergyAI Studio • Explain</title>
      </Helmet>

      <Card>
        <h1 className="mb-1 text-2xl font-bold text-white">Explain Prediction</h1>
        <p className="mb-5 text-sm text-slate-300">
          Run SHAP explanation directly without separate prediction step.
        </p>

        {drugsQuery.isLoading ? (
          <Loader label="Loading drug catalog..." />
        ) : (
          <PredictForm
            drugs={drugsQuery.data?.drugs || []}
            cellLines={cellLinesQuery.data?.cell_lines || fallbackCellLines}
            onSubmit={handleExplain}
            loading={explanationMutation.isPending}
            submitLabel="Run Explainability"
          />
        )}

        {explanationMutation.isError ? (
          <p className="mt-4 rounded-lg border border-rose-300/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
            {explanationMutation.error.message}
          </p>
        ) : null}
      </Card>

      {explanationMutation.data ? (
        <ExplanationPanel explanation={explanationMutation.data} />
      ) : null}
    </div>
  );
};

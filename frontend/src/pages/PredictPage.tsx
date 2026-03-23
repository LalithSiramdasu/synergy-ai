import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card } from '../components/common/Card';
import { Loader } from '../components/common/Loader';
import { PredictForm } from '../components/prediction/PredictForm';
import { ResultCard } from '../components/prediction/ResultCard';
import { Button } from '../components/common/Button';
import { ExplanationPanel } from '../components/explanation/ExplanationPanel';
import { useDrugs, useCellLines } from '../hooks/useDrugs';
import { usePrediction } from '../hooks/usePrediction';
import { useExplanation } from '../hooks/useExplanation';
import type { PredictionPayload, PredictionResponse } from '../types/api';

const fallbackCellLines = ['A375', 'MCF7', 'OVCAR-3', 'A549', '786-0', 'PC3', 'HCT116'];

export const PredictPage = () => {
  const [lastPayload, setLastPayload] = useState<PredictionPayload | null>(null);
  const [result, setResult] = useState<PredictionResponse | null>(null);

  const drugsQuery = useDrugs();
  const cellLinesQuery = useCellLines();
  const predictionMutation = usePrediction();
  const explanationMutation = useExplanation();

  const handlePredict = async (payload: PredictionPayload) => {
    const response = await predictionMutation.mutateAsync(payload);
    setLastPayload(payload);
    setResult(response);
  };

  const handleExplain = async () => {
    if (!lastPayload) return;
    await explanationMutation.mutateAsync(lastPayload);
  };

  return (
    <div className="space-y-5">
      <Helmet>
        <title>SynergyAI Studio • Predict</title>
      </Helmet>

      <Card className="relative overflow-hidden">
        <div
          className="absolute inset-x-0 -top-10 h-28 bg-gradient-to-r from-brand-500/10 via-transparent to-indigo-500/15 blur-3xl"
          aria-hidden
        />
        <div className="relative mb-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-brand-200">Predict</p>
            <h1 className="mt-1 text-3xl font-bold text-white">Single Prediction</h1>
            <p className="mt-2 text-sm text-slate-300">
              Enter two drugs and one cell line to estimate synergy score.
            </p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200">
            Real-time inference
          </span>
        </div>

        {drugsQuery.isLoading ? (
          <Loader label="Loading drug catalog..." />
        ) : (
          <PredictForm
            drugs={drugsQuery.data?.drugs || []}
            cellLines={cellLinesQuery.data?.cell_lines || fallbackCellLines}
            onSubmit={handlePredict}
            loading={predictionMutation.isPending}
          />
        )}

        {predictionMutation.isError ? (
          <p className="mt-4 rounded-lg border border-rose-300/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
            {predictionMutation.error.message}
          </p>
        ) : null}
      </Card>

      {result ? (
        <>
          <ResultCard result={result} />
          <Card>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white">Need explainability?</h2>
                <p className="text-sm text-slate-300">
                  Generate local feature-level explanation for this prediction.
                </p>
              </div>
              <Button onClick={handleExplain} disabled={explanationMutation.isPending}>
                {explanationMutation.isPending ? 'Explaining...' : 'Explain Prediction'}
              </Button>
            </div>
          </Card>
        </>
      ) : null}

      {explanationMutation.data ? (
        <ExplanationPanel explanation={explanationMutation.data} />
      ) : null}
    </div>
  );
};

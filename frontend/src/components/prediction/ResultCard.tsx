import { Card } from '../common/Card';
import { ScoreIndicator } from './ScoreIndicator';
import type { PredictionResponse } from '../../types/api';
import { BatchIcon, BrainIcon, DrugIcon, DnaIcon } from '../common/Icons';

export const ResultCard = ({ result }: { result: PredictionResponse }) => {
  return (
    <Card>
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <ScoreIndicator score={result.score} interpretation={result.interpretation} />

        <div className="grid gap-2 text-sm text-slate-300">
          <p className="inline-flex items-center gap-2">
            <DrugIcon className="h-4 w-4 text-brand-300" />
            <span className="text-slate-400">Drug 1:</span> {result.drug1_id}
          </p>
          <p className="inline-flex items-center gap-2">
            <BatchIcon className="h-4 w-4 text-indigo-300" />
            <span className="text-slate-400">Drug 2:</span> {result.drug2_id}
          </p>
          <p className="inline-flex items-center gap-2">
            <DnaIcon className="h-4 w-4 text-cyan-300" />
            <span className="text-slate-400">Cell Line:</span> {result.cell_line}
          </p>
          <p className="inline-flex items-center gap-2">
            <BrainIcon className="h-4 w-4 text-amber-300" />
            <span className="text-slate-400">Model:</span> {result.model_used}
          </p>
        </div>
      </div>
    </Card>
  );
};

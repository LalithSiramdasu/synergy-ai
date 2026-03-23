import { getInterpretationBadge, getInterpretationColor } from '../../utils/format';
import type { Interpretation } from '../../types/api';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { SparkIcon } from '../common/Icons';

export const ScoreIndicator = ({
  score,
  interpretation
}: {
  score: number;
  interpretation: Interpretation;
}) => {
  return (
    <div>
      <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300">
        <SparkIcon className="h-3.5 w-3.5 text-brand-300" />
        Synergy Score
      </p>
      <p className={`text-5xl font-black ${getInterpretationColor(score)}`}>
        <AnimatedCounter value={score} decimals={3} />
      </p>
      <span
        className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${getInterpretationBadge(interpretation)}`}
      >
        {interpretation}
      </span>
    </div>
  );
};

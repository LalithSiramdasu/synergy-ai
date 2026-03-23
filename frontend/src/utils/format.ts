import type { Interpretation } from '../types/api';

export const formatNumber = (value: number, digits = 3) => {
  if (Number.isNaN(value)) return '-';
  return Number(value).toFixed(digits);
};

export const normalizeInterpretation = (value?: string): Interpretation => {
  if (!value) return 'additive';
  const text = value.toLowerCase();
  if (text.includes('synerg')) return 'synergistic';
  if (text.includes('antagon')) return 'antagonistic';
  return 'additive';
};

export const getInterpretationColor = (score: number) => {
  if (score > 10) return 'text-emerald-300';
  if (score < -10) return 'text-rose-300';
  return 'text-amber-300';
};

export const getInterpretationBadge = (interpretation: Interpretation) => {
  if (interpretation === 'synergistic')
    return 'bg-emerald-500/20 text-emerald-200 border-emerald-300/30';
  if (interpretation === 'antagonistic') return 'bg-rose-500/20 text-rose-200 border-rose-300/30';
  return 'bg-amber-500/20 text-amber-200 border-amber-300/30';
};

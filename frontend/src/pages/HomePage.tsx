import { Helmet } from 'react-helmet-async';
import { HeroSection } from '../components/hero/HeroSection';
import { Card } from '../components/common/Card';
import { AnimatedCounter } from '../components/common/AnimatedCounter';
import { BatchIcon, BrainIcon, DnaIcon, SparkIcon } from '../components/common/Icons';

export const HomePage = () => {
  return (
    <div className="space-y-6">
      <Helmet>
        <title>SynergyAI Studio • Home</title>
      </Helmet>

      <HeroSection />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="group transition-transform hover:-translate-y-1">
          <div className="mb-3 inline-flex rounded-xl border border-brand-300/30 bg-brand-500/15 p-2 text-brand-100">
            <SparkIcon className="h-4 w-4" />
          </div>
          <h3 className="text-lg font-semibold text-white">Single Prediction</h3>
          <p className="mt-2 text-sm text-slate-300">
            Run instant synergy predictions for a drug pair.
          </p>
          <p className="mt-4 text-xs uppercase tracking-wider text-slate-400">
            <AnimatedCounter value={86} className="text-base font-bold text-brand-200" /> available
            drugs
          </p>
        </Card>

        <Card className="group transition-transform hover:-translate-y-1">
          <div className="mb-3 inline-flex rounded-xl border border-indigo-300/30 bg-indigo-500/15 p-2 text-indigo-100">
            <BrainIcon className="h-4 w-4" />
          </div>
          <h3 className="text-lg font-semibold text-white">Local Explainability</h3>
          <p className="mt-2 text-sm text-slate-300">
            Inspect grouped SHAP-style feature contributions.
          </p>
          <p className="mt-4 text-xs uppercase tracking-wider text-slate-400">
            <AnimatedCounter value={10} className="text-base font-bold text-indigo-200" />{' '}
            contribution groups
          </p>
        </Card>

        <Card className="group transition-transform hover:-translate-y-1">
          <div className="mb-3 inline-flex rounded-xl border border-cyan-300/30 bg-cyan-500/15 p-2 text-cyan-100">
            <BatchIcon className="h-4 w-4" />
          </div>
          <h3 className="text-lg font-semibold text-white">Batch Pipeline</h3>
          <p className="mt-2 text-sm text-slate-300">
            Upload CSV and export enriched prediction results.
          </p>
          <p className="mt-4 text-xs uppercase tracking-wider text-slate-400">
            <AnimatedCounter value={5} className="text-base font-bold text-cyan-200" /> mb upload
            budget
          </p>
        </Card>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4 border-brand-200/20 bg-gradient-to-r from-slate-950/70 to-slate-900/70">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-brand-300/30 bg-brand-500/15 p-3 text-brand-200">
            <DnaIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100">Research-Grade Inference Engine</p>
            <p className="text-xs text-slate-400">
              Built for oncological drug-combination exploration.
            </p>
          </div>
        </div>
        <p className="text-sm text-slate-300">
          Confidence signal{' '}
          <AnimatedCounter value={99.2} decimals={1} className="font-bold text-brand-200" />%
        </p>
      </Card>
    </div>
  );
};

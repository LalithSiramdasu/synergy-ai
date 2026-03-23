import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '../common/Button';

const MoleculeBackground = lazy(() =>
  import('./MoleculeBackground').then((module) => ({ default: module.MoleculeBackground }))
);

export const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-950/60 px-6 py-16 shadow-glow md:px-10">
      <Suspense
        fallback={
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-500/10 via-transparent to-indigo-500/15" />
        }
      >
        <MoleculeBackground />
      </Suspense>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 max-w-3xl"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-200">
          SynergyAI
        </p>
        <h1 className="mt-3 text-4xl font-black leading-tight text-white md:text-6xl">
          Precision Drug Synergy Intelligence
        </h1>
        <p className="mt-5 text-base leading-7 text-slate-200 md:text-lg">
          Predict drug combination outcomes, understand feature-level drivers with SHAP, and run
          high-throughput batch studies in one premium analytical experience.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={() => navigate('/predict')}>Run Prediction</Button>
          <Button variant="ghost" onClick={() => navigate('/global')}>
            Explore Global Insights
          </Button>
        </div>
      </motion.div>
    </section>
  );
};

import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BatchIcon, BrainIcon, ChartIcon, HomeIcon, SparkIcon } from '../common/Icons';

const navItems = [
  { to: '/', label: 'Home', icon: HomeIcon },
  { to: '/predict', label: 'Predict', icon: SparkIcon },
  { to: '/explain', label: 'Explain', icon: BrainIcon },
  { to: '/batch', label: 'Batch', icon: BatchIcon },
  { to: '/global', label: 'Global', icon: ChartIcon }
];

export const Navbar = () => {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-40 border-b border-white/10 bg-gradient-to-r from-slate-950/70 via-slate-900/70 to-slate-950/70 backdrop-blur-2xl shadow-[0_10px_60px_rgba(0,0,0,0.35)]"
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2 text-lg font-bold text-white">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-gradient-to-r from-brand-300 to-indigo-400 shadow-[0_0_0_4px_rgba(99,102,241,0.18)]" />
          SynergyAI Studio
        </div>

        <nav className="flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-white/10 text-white shadow-[0_0_0_1px_rgba(125,164,255,0.35)]'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </motion.header>
  );
};

import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BatchIcon, BrainIcon, ChartIcon, HomeIcon, SparkIcon } from '../common/Icons';
import { ThemeToggle } from './ThemeToggle';

const navItems = [
  { to: '/', label: 'Home', icon: HomeIcon },
  { to: '/predict', label: 'Predict', icon: SparkIcon },
  { to: '/explain', label: 'Explain', icon: BrainIcon },
  { to: '/batch', label: 'Batch', icon: BatchIcon },
  { to: '/global', label: 'Global', icon: ChartIcon }
];

export const Navbar = () => {
  return (
    <motion.header initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="sticky top-0 z-40 nav-shell">
      <div className="nav-inner flex flex-wrap items-center gap-3 px-4 py-3 md:flex-nowrap">
        <div className="nav-brand flex items-center gap-2 text-lg font-bold">
          <span className="logo-orb" />
          SynergyAI Studio
        </div>

        <div className="nav-controls flex flex-1 items-center justify-end gap-3">
          <nav className="nav-links flex flex-wrap items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </motion.header>
  );
};

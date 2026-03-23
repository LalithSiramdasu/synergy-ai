import { motion } from 'framer-motion';
import type { PropsWithChildren } from 'react';

export const FadeIn = ({ children }: PropsWithChildren) => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
      {children}
    </motion.div>
  );
};

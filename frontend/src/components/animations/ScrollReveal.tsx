import { motion } from 'framer-motion';
import type { PropsWithChildren } from 'react';

export const ScrollReveal = ({ children }: PropsWithChildren) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
};

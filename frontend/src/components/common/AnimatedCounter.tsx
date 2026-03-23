import { useEffect, useMemo, useState } from 'react';

interface AnimatedCounterProps {
  value: number;
  durationMs?: number;
  decimals?: number;
  className?: string;
}

export const AnimatedCounter = ({
  value,
  durationMs = 900,
  decimals = 0,
  className = ''
}: AnimatedCounterProps) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const from = displayValue;
    const to = value;

    let frame = 0;

    const animate = (time: number) => {
      const progress = Math.min((time - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(from + (to - from) * eased);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const formatted = useMemo(() => displayValue.toFixed(decimals), [displayValue, decimals]);

  return <span className={className}>{formatted}</span>;
};

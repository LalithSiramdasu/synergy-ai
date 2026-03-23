import type { PropsWithChildren } from 'react';

interface CardProps {
  className?: string;
}

export const Card = ({ children, className = '' }: PropsWithChildren<CardProps>) => {
  return <div className={`glass-panel p-5 md:p-6 ${className}`}>{children}</div>;
};

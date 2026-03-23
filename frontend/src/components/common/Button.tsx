import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost';
}

export const Button = ({
  children,
  className = '',
  variant = 'primary',
  ...rest
}: PropsWithChildren<ButtonProps>) => {
  const variantClass =
    variant === 'ghost'
      ? 'border border-white/20 bg-white/5 text-slate-100 hover:bg-white/10'
      : 'btn-glow text-white';

  return (
    <button
      className={`btn-base inline-flex items-center justify-center rounded-xl px-4 py-2.5 font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${variantClass} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

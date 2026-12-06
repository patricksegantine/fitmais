import React from 'react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'indigo';
type Size = 'sm' | 'md' | 'lg' | 'touch';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-brand-orange hover:bg-brand-orange-hover text-white shadow-sm shadow-brand-orange/20 disabled:opacity-50',
  secondary:
    'bg-brand-elevated hover:bg-zinc-600 text-zinc-100 border border-brand-border disabled:opacity-50',
  indigo:
    'bg-brand-indigo hover:bg-brand-indigo-light text-white border border-brand-indigo-light/40 disabled:opacity-50',
  danger:
    'bg-red-600/90 hover:bg-red-600 text-white disabled:opacity-50',
  ghost:
    'bg-transparent hover:bg-brand-elevated text-zinc-300 hover:text-white disabled:opacity-50',
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2 text-sm rounded-lg',
  lg: 'px-5 py-3 text-base rounded-xl',
  touch: 'min-h-[48px] px-5 py-3 text-base rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-brand-orange/60 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  highlight?: 'none' | 'orange' | 'danger' | 'indigo';
}

const highlightClasses = {
  none: 'border-brand-border',
  orange: 'border-brand-orange/70 ring-1 ring-brand-orange/25',
  danger: 'border-red-500/70 ring-1 ring-red-500/25',
  indigo: 'border-brand-indigo-light/70 ring-1 ring-brand-indigo-light/30',
};

export function Card({
  highlight = 'none',
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl bg-brand-card border ${highlightClasses[highlight]} shadow-lg shadow-black/20 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

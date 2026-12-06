import React from 'react';

type BadgeColor = 'orange' | 'indigo' | 'green' | 'red' | 'amber' | 'neutral';

const colorMap: Record<BadgeColor, string> = {
  orange: 'bg-brand-orange/20 text-orange-300 border-brand-orange/40',
  indigo: 'bg-brand-indigo/60 text-indigo-200 border-brand-indigo-light/50',
  green: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  red: 'bg-red-500/15 text-red-300 border-red-500/40',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  neutral: 'bg-zinc-700/60 text-zinc-300 border-zinc-600',
};

export function Badge({
  color = 'neutral',
  className = '',
  children,
}: {
  color?: BadgeColor;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${colorMap[color]} ${className}`}
    >
      {children}
    </span>
  );
}

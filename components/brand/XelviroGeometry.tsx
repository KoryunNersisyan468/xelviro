import React from 'react';

/**
 * Decorative modular pixel-square cluster directly referencing the
 * staggered geometric squares beside the official XELVIRO emblem.
 */
export function XelviroSquareCluster({
  accent = 'blue',
  className = '',
}: {
  accent?: 'blue' | 'dual';
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-grid grid-cols-2 gap-1 shrink-0 ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-[1px] bg-[#2166F5]" />
      <span className="h-1.5 w-1.5 rounded-[1px] bg-transparent" />
      <span className="h-1.5 w-1.5 rounded-[1px] bg-transparent" />
      <span
        className={`h-1.5 w-1.5 rounded-[1px] ${
          accent === 'dual' ? 'bg-[#FF941F]' : 'bg-[#2166F5]/80'
        }`}
      />
      <span className="h-1.5 w-1.5 rounded-[1px] bg-[#2166F5]" />
      <span className="h-1.5 w-1.5 rounded-[1px] bg-transparent" />
    </span>
  );
}

/**
 * Architectural corner frame brackets inspired by the four-way XELVIRO geometry.
 */
export function XelviroCrosshairFrame({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -start-px z-10 h-3 w-3 border-t-2 border-s-2 border-[#2166F5]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -end-px z-10 h-3 w-3 border-t-2 border-e-2 border-[#FF941F]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -start-px z-10 h-3 w-3 border-b-2 border-s-2 border-[#2166F5]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -end-px z-10 h-3 w-3 border-b-2 border-e-2 border-[#07182C] dark:border-[#FFFFFF]"
      />
      {children}
    </div>
  );
}

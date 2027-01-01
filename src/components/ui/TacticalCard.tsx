import React from 'react';
import { clsx } from 'clsx';

interface TacticalCardProps {
  children: React.ReactNode;
  className?: string;
  withCorners?: boolean;
  variant?: 'panel' | 'block';
  alertPulse?: boolean;
}

export function TacticalCard({
  children,
  className,
  withCorners = true,
  variant = 'panel',
  alertPulse = false,
}: TacticalCardProps) {
  return (
    <div
      className={clsx(
        'relative rounded-[4px] transition-colors',
        variant === 'panel' ? 'bg-[#181A1F]' : 'bg-[#1E2128]',
        alertPulse
          ? 'border border-[#E74C3C]/70 shadow-[0_0_20px_rgba(231,76,60,0.18)]'
          : 'border border-[#C5A059]/[0.22]',
        className
      )}
    >
      {withCorners && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[1px] -top-[1px] h-2.5 w-2.5 border-l-2 border-t-2 border-[#C5A059]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[1px] -top-[1px] h-2.5 w-2.5 border-r-2 border-t-2 border-[#C5A059]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[1px] -left-[1px] h-2.5 w-2.5 border-b-2 border-l-2 border-[#C5A059]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[1px] -right-[1px] h-2.5 w-2.5 border-b-2 border-r-2 border-[#C5A059]"
          />
        </>
      )}
      {children}
    </div>
  );
}

export function TacticalSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={clsx(
        'animate-pulse rounded-[4px] bg-[#1E2128] border border-[#C5A059]/10',
        className
      )}
    />
  );
}

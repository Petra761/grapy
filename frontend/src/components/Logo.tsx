import { cn } from '@/shared/utils';

/** Isotipo de grapy: racimo con tallo y hoja. Es el mismo dibujo que public/favicon.svg */
export function Isotipo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} aria-hidden="true">
      <path
        d="M16 12C16 8.5 14.5 5.5 11 3.5"
        fill="none"
        className="stroke-tannat"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M16.5 9.5C19 4.5 24 3.2 28.5 4.2C27 9 21.5 11.2 16.5 9.5Z" className="fill-parra" />
      <g className="fill-tannat">
        <circle cx="9.5" cy="15.5" r="3.1" />
        <circle cx="16" cy="15.5" r="3.1" />
        <circle cx="22.5" cy="15.5" r="3.1" />
        <circle cx="12.75" cy="21.6" r="3.1" />
        <circle cx="19.25" cy="21.6" r="3.1" />
        <circle cx="16" cy="27.7" r="3.1" />
      </g>
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-tannat', className)}>
      <Isotipo />
      <span className="text-2xl font-bold font-stretch-90%">grapy</span>
    </span>
  );
}

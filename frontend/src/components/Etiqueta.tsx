import type { ReactNode } from 'react';
import { formatearKg } from '@/shared/formato';
import { cn } from '@/shared/utils';

interface Props {
  /** Sin código (vista previa) se muestra "L-····". */
  codigo?: string;
  variedad?: string;
  productor?: string;
  vinedo?: string | null;
  kg?: number | null;
  /** Talón troquelado, por ejemplo con el QR. */
  talon?: ReactNode;
  className?: string;
}

/** El sello de grapy: la etiqueta que se cuelga en la carga (ver DESIGN.md). */
export function Etiqueta({ codigo, variedad, productor, vinedo, kg, talon, className }: Props) {
  const origen = [productor, vinedo].filter(Boolean).join(', ');
  return (
    <article
      aria-label={codigo ? `Etiqueta del lote ${codigo}` : 'Vista previa de la etiqueta'}
      className={cn(
        '@container overflow-hidden rounded-etiqueta bg-superficie shadow-[0_1px_0_rgb(30_20_36/0.12)]',
        className,
      )}
    >
      {/* Franja con el ojal por donde pasa el cordel */}
      <div className="flex h-7 items-center justify-center bg-tannat">
        <span className="size-3 rounded-full bg-fondo ring-2 ring-white/40" aria-hidden="true" />
      </div>
      <div className="flex flex-col @md:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-1 p-4">
          <p
            className={cn(
              'text-codigo font-extrabold whitespace-nowrap font-stretch-70% tabular-nums',
              codigo ? 'text-tannat' : 'text-tinta-suave/60',
            )}
          >
            {codigo ?? 'L-····'}
          </p>
          <p className="text-fila font-semibold">
            {variedad ?? <span className="font-normal text-tinta-suave">Variedad</span>}
          </p>
          <p className="text-tinta-suave">{origen || 'Productor'}</p>
          {kg != null && (
            <p className="mt-1 text-fila font-semibold tabular-nums">{formatearKg(kg)}</p>
          )}
        </div>
        {talon && (
          <div className="flex flex-col items-center justify-center gap-2 border-t-2 border-dashed border-borde/60 p-4 @md:border-t-0 @md:border-l-2">
            {talon}
          </div>
        )}
      </div>
    </article>
  );
}

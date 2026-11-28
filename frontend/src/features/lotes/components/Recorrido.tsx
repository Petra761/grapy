import { formatearFecha, formatearKg } from '@/shared/formato';
import type { Movimiento } from '@/shared/tipos';

type Paso = Omit<Movimiento, 'kg'> & { kg?: number };

/** Línea de tiempo de dónde entró la uva y cómo se trasladó, del más antiguo al más reciente. */
export function Recorrido({ pasos }: { pasos: Paso[] }) {
  return (
    <ol className="flex flex-col">
      {pasos.map((paso, i) => (
        <li key={`${paso.fecha}-${i}`} className="relative flex gap-3 pb-4 last:pb-0">
          {/* Punto y línea que une los pasos */}
          <span className="relative flex w-4 shrink-0 justify-center" aria-hidden="true">
            <span className="mt-1.5 size-3 rounded-full bg-tannat ring-4 ring-tannat-tenue" />
            {i < pasos.length - 1 && (
              <span className="absolute top-5 bottom-[-0.25rem] w-0.5 bg-borde/50" />
            )}
          </span>
          <div className="min-w-0">
            <p className="font-semibold">
              {paso.origen ? `De ${paso.origen} a ${paso.destino}` : `Entró a ${paso.destino}`}
              {paso.kg !== undefined && (
                <span className="font-normal tabular-nums text-tinta-suave">
                  {' '}
                  · {formatearKg(paso.kg)}
                </span>
              )}
            </p>
            <p className="text-ayuda text-tinta-suave">
              <time dateTime={paso.fecha}>{formatearFecha(paso.fecha)}</time>
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

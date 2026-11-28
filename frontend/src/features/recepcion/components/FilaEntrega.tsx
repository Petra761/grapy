import { useEffect, useRef, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface Props {
  id: string;
  etiqueta: string;
  /** Lo que se muestra plegada; null si todavía no tiene dato. */
  valor: string | null;
  abierta: boolean;
  /** Si al abrirse debe recibir el foco (solo tras una acción de la persona). */
  enfocar: boolean;
  alAbrir: () => void;
  /** El editor de la fila abierta. */
  children: ReactNode;
}

/** Una fila de la entrega: plegada (dato y "Cambiar") o abierta para elegir o escribir. */
export function FilaEntrega({ id, etiqueta, valor, abierta, enfocar, alAbrir, children }: Props) {
  const contenedor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Al abrirse por una acción de la persona, el foco va al control de la fila (no al cargar)
    if (!abierta || !enfocar || !contenedor.current) return;
    const elegida = contenedor.current.querySelector<HTMLElement>('[data-state="on"]');
    (elegida ?? contenedor.current.querySelector<HTMLElement>('input, textarea, button'))?.focus();
  }, [abierta, enfocar]);

  const accion = valor ? 'Cambiar' : 'Elegir';

  return (
    <div className="border-b border-borde/40 py-3 last:border-b-0">
      <div className="flex min-h-12 items-center justify-between gap-3">
        <div className="min-w-0">
          <p id={`${id}-etiqueta`} className="text-ayuda text-tinta-suave">
            {etiqueta}
          </p>
          {!abierta && (
            <p className="truncate text-fila font-semibold">
              {valor ?? <span className="font-normal text-tinta-suave">Sin elegir</span>}
            </p>
          )}
        </div>
        {!abierta && (
          <Button
            variant="secundario"
            onClick={alAbrir}
            aria-label={`${accion} ${etiqueta.toLowerCase()}`}
          >
            {accion}
          </Button>
        )}
      </div>
      {abierta && (
        <div ref={contenedor} className="mt-2">
          {children}
        </div>
      )}
    </div>
  );
}

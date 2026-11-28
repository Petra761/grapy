import { useEffect, useRef, type ReactNode } from 'react';
import { CircleAlert, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/shared/utils';

interface Props {
  id: string;
  etiqueta: string;
  /** Lo que se muestra plegada; null si todavía no tiene dato. */
  valor: string | null;
  abierta: boolean;
  /** Cambia cada vez que una acción de la persona pide mover el foco; 0 al cargar. */
  pedidoFoco: number;
  error?: string;
  /** Aviso que no bloquea. */
  aviso?: string;
  /** Dato dudoso de la IA: se destaca sin trabar. */
  porVerificar?: boolean;
  /** Lo que entendió la IA si no está en la lista. */
  sugerencia?: string;
  alAbrir: () => void;
  /** El editor de la fila abierta. */
  children: ReactNode;
}

/** Una fila de la entrega: plegada (dato y "Cambiar") o abierta para elegir o escribir. */
export function FilaEntrega(props: Props) {
  const { id, etiqueta, valor, abierta, pedidoFoco, error, aviso, porVerificar, sugerencia } =
    props;
  const { alAbrir, children } = props;
  const contenedor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Al abrirse por una acción de la persona, el foco va al control de la fila (no al cargar)
    if (!abierta || !pedidoFoco || !contenedor.current) return;
    const elegida = contenedor.current.querySelector<HTMLElement>('[data-state="on"]');
    (elegida ?? contenedor.current.querySelector<HTMLElement>('input, textarea, button'))?.focus();
  }, [abierta, pedidoFoco]);

  const accion = valor ? 'Cambiar' : 'Elegir';

  return (
    <div
      className={cn(
        'border-b border-borde/40 py-3 last:border-b-0',
        porVerificar &&
          !error &&
          '-mx-4 my-1 rounded-control border-2 border-dashed border-carton-borde bg-carton-tenue px-3 last:border-b-2',
        error && '-mx-4 border-l-4 border-l-error pr-4 pl-3',
      )}
    >
      <div className="flex min-h-12 items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2">
            <span id={`${id}-etiqueta`} className="text-ayuda text-tinta-suave">
              {etiqueta}
            </span>
            {porVerificar && (
              <span className="inline-flex items-center gap-1 rounded-full bg-carton px-2 py-0.5 text-ayuda font-semibold text-tinta">
                <CircleAlert className="size-4" aria-hidden="true" />
                Por verificar
              </span>
            )}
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
      {sugerencia && (
        <p id={`${id}-sugerencia`} className="mt-1 text-tinta">
          La IA entendió: <strong className="font-semibold">{sugerencia}</strong>. No está en la
          lista: elige una opción.
        </p>
      )}
      {abierta && (
        <div ref={contenedor} className="mt-2">
          {children}
        </div>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 flex items-start gap-2 font-semibold text-error">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      {aviso && !error && (
        <p
          id={`${id}-aviso`}
          className="mt-2 flex items-start gap-2 rounded-control border border-dashed border-carton-borde bg-carton-tenue px-3 py-2"
        >
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-carton-borde" aria-hidden="true" />
          {aviso}
        </p>
      )}
    </div>
  );
}

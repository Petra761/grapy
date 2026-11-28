import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { formatearKg, leerKg } from '@/shared/formato';
import type { CampoIa, Catalogos, Opcion } from '@/shared/tipos';
import { BORRADOR_VACIO, FILAS, siguientePendiente } from '../borrador';
import type { Borrador } from '../types';
import { FilaEntrega } from './FilaEntrega';

const ETIQUETAS: Record<CampoIa, string> = {
  productor: 'Productor',
  vinedo: 'Viñedo (opcional)',
  zona: 'Zona',
  variedad: 'Variedad',
  pesoKg: 'Peso',
  destino: 'Destino',
};

export function RevisionEntrega({ catalogos }: { catalogos: Catalogos }) {
  const [borrador, setBorrador] = useState<Borrador>(BORRADOR_VACIO);
  const [revisadas, setRevisadas] = useState<ReadonlySet<CampoIa>>(new Set());
  const [activa, setActiva] = useState<CampoIa | null>(() => siguientePendiente(new Set()));
  const [enfocar, setEnfocar] = useState(false);
  const [conObservaciones, setConObservaciones] = useState(false);
  const guardar = useRef<HTMLButtonElement>(null);

  const nombre = (opciones: Opcion[], id: string) => opciones.find((o) => o.id === id)?.nombre;

  function cambiar(campo: keyof Borrador, valor: string) {
    setBorrador((b) => ({ ...b, [campo]: valor }));
  }

  function abrir(campo: CampoIa) {
    setActiva(campo);
    setEnfocar(true);
  }

  /** Pliega la fila y abre la siguiente que falta revisar. */
  function confirmar(campo: CampoIa) {
    const nuevas = new Set(revisadas).add(campo);
    const siguiente = siguientePendiente(nuevas, campo);
    setRevisadas(nuevas);
    setActiva(siguiente);
    setEnfocar(true);
  }

  // Sin filas pendientes, el foco pasa a la acción principal
  useEffect(() => {
    if (enfocar && activa === null) guardar.current?.focus();
  }, [activa, enfocar]);

  function elegir(campo: CampoIa, valor: string) {
    // Tocar otra vez la opción elegida la deja como está
    if (valor) cambiar(campo, valor);
    if (valor || borrador[campo]) confirmar(campo);
  }

  function mostrado(campo: CampoIa): string | null {
    const valor = borrador[campo];
    switch (campo) {
      case 'productor':
        return nombre(catalogos.productores, valor) ?? null;
      case 'variedad':
        return nombre(catalogos.variedades, valor) ?? null;
      case 'destino':
        return nombre(catalogos.destinos, valor) ?? null;
      case 'pesoKg': {
        const kg = leerKg(valor);
        return kg === null ? valor || null : formatearKg(kg);
      }
      case 'vinedo':
        return valor || (revisadas.has('vinedo') ? 'Sin viñedo' : null);
      default:
        return valor || null;
    }
  }

  function chips(campo: CampoIa, opciones: Opcion[]) {
    return (
      <ToggleGroup
        type="single"
        value={borrador[campo]}
        onValueChange={(valor) => elegir(campo, valor)}
        aria-labelledby={`${campo}-etiqueta`}
      >
        {opciones.map((o) => (
          <ToggleGroupItem key={o.id} value={o.id}>
            {o.nombre}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    );
  }

  function texto(campo: 'vinedo' | 'pesoKg') {
    const alEnviar = (e: FormEvent) => {
      e.preventDefault();
      confirmar(campo);
    };
    const esPeso = campo === 'pesoKg';
    return (
      <form onSubmit={alEnviar} className="flex gap-2">
        <div className="relative flex-1">
          <Input
            value={borrador[campo]}
            onChange={(e) => cambiar(campo, e.target.value)}
            aria-labelledby={`${campo}-etiqueta`}
            inputMode={esPeso ? 'decimal' : 'text'}
            autoComplete="off"
            enterKeyHint="next"
            placeholder={esPeso ? '850' : 'El Molino'}
            className={esPeso ? 'pr-12 text-fila tabular-nums' : undefined}
          />
          {esPeso && (
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-tinta-suave">
              kg
            </span>
          )}
        </div>
        <Button type="submit" variant="secundario">
          Listo
        </Button>
      </form>
    );
  }

  function editor(campo: CampoIa) {
    switch (campo) {
      case 'productor':
        return chips(campo, catalogos.productores);
      case 'variedad':
        return chips(campo, catalogos.variedades);
      case 'destino':
        return chips(campo, catalogos.destinos);
      case 'zona':
        return (
          <ToggleGroup
            type="single"
            variant="segmento"
            value={borrador.zona}
            onValueChange={(valor) => elegir('zona', valor)}
            aria-labelledby="zona-etiqueta"
            className="flex-nowrap"
          >
            {catalogos.zonas.map((z) => (
              <ToggleGroupItem
                key={z}
                value={z}
                className="px-2 text-center leading-tight whitespace-normal"
              >
                {z}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        );
      default:
        return texto(campo);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_18rem] md:items-start lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section aria-labelledby="revision-titulo" className="rounded-panel bg-superficie px-4 py-2">
        <h2 id="revision-titulo" className="pt-2 text-fila font-bold">
          Revisa la entrega
        </h2>
        {FILAS.map((campo) => (
          <FilaEntrega
            key={campo}
            id={campo}
            etiqueta={ETIQUETAS[campo]}
            valor={mostrado(campo)}
            abierta={activa === campo}
            enfocar={enfocar}
            alAbrir={() => abrir(campo)}
          >
            {editor(campo)}
          </FilaEntrega>
        ))}
        <div className="border-t border-borde/40 py-3">
          {conObservaciones ? (
            <div className="flex flex-col gap-1">
              <Label htmlFor="observaciones">Observaciones (opcional)</Label>
              <Textarea
                id="observaciones"
                value={borrador.observaciones}
                onChange={(e) => cambiar('observaciones', e.target.value)}
                autoFocus
              />
            </div>
          ) : (
            <Button variant="enlace" className="px-0" onClick={() => setConObservaciones(true)}>
              <Plus aria-hidden="true" />
              Agregar observación
            </Button>
          )}
        </div>
      </section>

      {/* En celular queda fijo encima de la barra de navegación; en escritorio, en la columna derecha */}
      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] -mx-4 bg-fondo/95 px-4 py-3 md:top-6 md:bottom-auto md:mx-0 md:rounded-panel md:bg-superficie md:p-4">
        <Button ref={guardar} variant="confirmar" className="w-full">
          Guardar entrega
        </Button>
      </div>
    </div>
  );
}

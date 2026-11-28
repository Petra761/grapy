import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { CircleAlert, Plus, TriangleAlert } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Etiqueta } from '@/components/Etiqueta';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { formatearKg, leerKg } from '@/shared/formato';
import { mensajeDeError } from '@/shared/http';
import type { CampoIa, Catalogos, Opcion } from '@/shared/tipos';
import { crearLote } from '../api/recepcion';
import { aEntrega, avisoDePeso, FILAS, siguientePendiente, validar } from '../borrador';
import type { Borrador, Errores, InicioRevision, MarcasIa } from '../types';
import { FilaEntrega } from './FilaEntrega';

const ETIQUETAS: Record<CampoIa, string> = {
  productor: 'Productor',
  vinedo: 'Viñedo (opcional)',
  zona: 'Zona',
  variedad: 'Variedad',
  pesoKg: 'Peso',
  destino: 'Destino',
};

interface Props {
  catalogos: Catalogos;
  /** Vacío (a mano) o con la propuesta de la IA. Para empezar de nuevo, cambia la `key`. */
  inicio: InicioRevision;
  /** Va arriba de las filas, en la misma columna (el texto del asistente). */
  encabezado?: ReactNode;
  /** Para conservar las observaciones si se vuelve a pedir una propuesta. */
  alCambiarObservaciones?: (texto: string) => void;
}

export function RevisionEntrega({ catalogos, inicio, encabezado, alCambiarObservaciones }: Props) {
  const [borrador, setBorrador] = useState<Borrador>(inicio.borrador);
  const [revisadas, setRevisadas] = useState<ReadonlySet<CampoIa>>(() => new Set(inicio.revisadas));
  const [activa, setActiva] = useState<CampoIa | null>(() =>
    siguientePendiente(new Set(inicio.revisadas)),
  );
  const [marcas, setMarcas] = useState<MarcasIa>(inicio.marcas);
  // Tras una propuesta de la IA, el foco va a lo primero que hay que revisar (o a Guardar)
  const [pedidoFoco, setPedidoFoco] = useState(inicio.marcas.registroIaId ? 1 : 0);
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string>();
  const navegar = useNavigate();
  const [conObservaciones, setConObservaciones] = useState(Boolean(inicio.borrador.observaciones));
  const guardar = useRef<HTMLButtonElement>(null);

  const nombre = (opciones: Opcion[], id: string) => opciones.find((o) => o.id === id)?.nombre;
  const pedirFoco = () => setPedidoFoco((n) => n + 1);

  /** Al tocar un dato, la persona ya lo revisó: deja de estar por verificar. */
  function quitarMarca(campo: CampoIa) {
    setMarcas((m) => {
      const { [campo]: _, ...sugerencias } = m.sugerencias;
      return { ...m, porVerificar: m.porVerificar.filter((c) => c !== campo), sugerencias };
    });
  }

  function cambiar(campo: keyof Borrador, valor: string) {
    setBorrador((b) => ({ ...b, [campo]: valor }));
    if (campo === 'observaciones') {
      alCambiarObservaciones?.(valor);
      return;
    }
    // El error se quita al corregir; nada de lo escrito se borra
    setErrores(({ [campo]: _, ...resto }) => resto);
    quitarMarca(campo);
  }

  function abrir(campo: CampoIa) {
    setActiva(campo);
    pedirFoco();
  }

  /** Pliega la fila y abre la siguiente que falta revisar. */
  function confirmar(campo: CampoIa) {
    // El peso se revisa al darlo por listo, para avisar en el momento
    const errorPeso = campo === 'pesoKg' ? validar(borrador).pesoKg : undefined;
    if (errorPeso) {
      setErrores((e) => ({ ...e, pesoKg: errorPeso }));
      pedirFoco();
      return;
    }
    const nuevas = new Set(revisadas).add(campo);
    const siguiente = siguientePendiente(nuevas, campo);
    quitarMarca(campo);
    setRevisadas(nuevas);
    setActiva(siguiente);
    pedirFoco();
  }

  /** Con errores abre la primera fila que falla. Sin errores, envía y abre el lote con su QR. */
  async function guardarEntrega() {
    const encontrados = validar(borrador);
    const primera = FILAS.find((campo) => encontrados[campo]);
    setErrores(encontrados);
    setErrorGuardado(undefined);
    if (primera) {
      setActiva(primera);
      pedirFoco();
      return;
    }
    setGuardando(true);
    try {
      const lote = await crearLote(aEntrega(borrador, marcas.registroIaId));
      navegar(`/lotes/${lote.id}`, { state: { recienGuardado: true } });
    } catch (e) {
      // Los datos se quedan como estaban para intentar de nuevo
      setErrorGuardado(mensajeDeError(e));
      setGuardando(false);
    }
  }

  // Sin filas pendientes, el foco pasa a la acción principal
  useEffect(() => {
    if (pedidoFoco && activa === null) guardar.current?.focus();
  }, [activa, pedidoFoco]);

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

  /** Une el control con su error o aviso, para lectores de pantalla. */
  function accesibilidad(campo: CampoIa) {
    const aviso = campo === 'pesoKg' && avisoDePeso(borrador.pesoKg);
    const descripciones = [
      marcas.sugerencias[campo] && `${campo}-sugerencia`,
      errores[campo] ? `${campo}-error` : aviso && `${campo}-aviso`,
    ].filter(Boolean);
    return {
      'aria-labelledby': `${campo}-etiqueta`,
      'aria-invalid': errores[campo] ? true : undefined,
      'aria-describedby': descripciones.join(' ') || undefined,
    };
  }

  // Lo que la IA no entendió o le quedó en duda, en palabras para la persona
  const faltantes = marcas.faltantes.filter((c) => !borrador[c]);
  const avisosIa = [
    ...(faltantes.length
      ? [
          `No entendí: ${faltantes.map((c) => ETIQUETAS[c].toLowerCase()).join(', ')}. Complétalo abajo.`,
        ]
      : []),
    ...marcas.ambiguedades,
  ];

  function chips(campo: CampoIa, opciones: Opcion[]) {
    return (
      <ToggleGroup
        type="single"
        value={borrador[campo]}
        onValueChange={(valor) => elegir(campo, valor)}
        {...accesibilidad(campo)}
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
            {...accesibilidad(campo)}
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
            {...accesibilidad('zona')}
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
      <div className="flex min-w-0 flex-col gap-4">
        {encabezado}
        {avisosIa.length > 0 && (
          <ul className="flex flex-col gap-2 rounded-panel border-2 border-dashed border-carton-borde bg-carton-tenue p-3">
            {avisosIa.map((aviso) => (
              <li key={aviso} className="flex items-start gap-2">
                <TriangleAlert
                  className="mt-0.5 size-5 shrink-0 text-carton-borde"
                  aria-hidden="true"
                />
                {aviso}
              </li>
            ))}
          </ul>
        )}
        <section
          aria-labelledby="revision-titulo"
          className="rounded-panel bg-superficie px-4 py-2"
        >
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
              pedidoFoco={pedidoFoco}
              error={errores[campo]}
              porVerificar={marcas.porVerificar.includes(campo)}
              sugerencia={marcas.sugerencias[campo]}
              aviso={campo === 'pesoKg' ? avisoDePeso(borrador.pesoKg) : undefined}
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
      </div>

      {/* En celular queda fijo encima de la barra de navegación; en escritorio, en la columna derecha */}
      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] -mx-4 bg-fondo px-4 py-3 md:top-6 md:bottom-auto md:mx-0 md:rounded-panel md:bg-superficie md:p-4">
        <Etiqueta
          className="mb-4 hidden md:block"
          variedad={mostrado('variedad') ?? undefined}
          productor={mostrado('productor') ?? undefined}
          vinedo={borrador.vinedo.trim() || null}
          kg={leerKg(borrador.pesoKg)}
        />
        <div role="alert" className="empty:hidden">
          {errorGuardado && (
            <div className="mb-3 flex items-start gap-2 rounded-control border-2 border-error bg-superficie p-3">
              <CircleAlert className="mt-0.5 size-5 shrink-0 text-error" aria-hidden="true" />
              <p>
                <span className="font-semibold text-error">
                  No se pudo guardar. Tus datos siguen aquí: intenta de nuevo.
                </span>{' '}
                <span className="text-tinta-suave">{errorGuardado}</span>
              </p>
            </div>
          )}
        </div>
        <Button
          ref={guardar}
          variant="confirmar"
          className="w-full"
          onClick={guardarEntrega}
          ocupado={guardando}
        >
          Guardar entrega
        </Button>
      </div>
    </div>
  );
}

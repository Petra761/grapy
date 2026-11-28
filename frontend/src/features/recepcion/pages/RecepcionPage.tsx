import { useRef, useState } from 'react';
import { Sparkles, TriangleAlert } from 'lucide-react';
import { EstadoDeCarga } from '@/components/EstadoDeCarga';
import { Button } from '@/components/ui/button';
import type { Catalogos } from '@/shared/tipos';
import { useCarga } from '@/shared/useCarga';
import { interpretar, obtenerCatalogos } from '../api/recepcion';
import { aplicarPropuesta, INICIO_MANUAL } from '../borrador';
import { AsistenteIa } from '../components/AsistenteIa';
import { RevisionEntrega } from '../components/RevisionEntrega';
import type { InicioRevision } from '../types';

export function RecepcionPage() {
  const { datos, error, reintentar } = useCarga('catalogos', obtenerCatalogos);
  const sinListas =
    datos &&
    [datos.productores, datos.variedades, datos.destinos, datos.zonas].some((l) => !l.length);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-titulo font-bold">¿Qué llegó, cumpa?</h1>
      {!datos ? (
        <EstadoDeCarga error={error} alReintentar={reintentar} />
      ) : sinListas ? (
        <p className="rounded-panel bg-superficie p-4">
          Faltan productores, variedades, destinos o zonas en el sistema. Pide que los carguen para
          registrar entregas.
        </p>
      ) : (
        <Recepcion catalogos={datos} />
      )}
    </div>
  );
}

const MINIMO_TEXTO = 3;
const IA_CAIDA = 'El asistente no está disponible. Llena los datos a mano.';

/** Dos momentos: contar qué llegó (texto para la IA) y revisar las filas antes de guardar. */
function Recepcion({ catalogos }: { catalogos: Catalogos }) {
  const [texto, setTexto] = useState('');
  const [inicio, setInicio] = useState<InicioRevision | null>(null);
  // Cambia en cada propuesta nueva para que la revisión empiece desde ella
  const [version, setVersion] = useState(0);
  const [editando, setEditando] = useState(false);
  const [entendiendo, setEntendiendo] = useState(false);
  const [errorTexto, setErrorTexto] = useState<string>();
  const [iaCaida, setIaCaida] = useState(false);
  const observaciones = useRef('');

  function empezar(nuevo: InicioRevision) {
    setInicio(nuevo);
    setVersion((v) => v + 1);
    setEditando(false);
  }

  async function entender() {
    const limpio = texto.trim();
    if (limpio.length < MINIMO_TEXTO) {
      setErrorTexto(
        'Escribe qué llegó, por ejemplo: "Don Mario, Tannat, 850 kilos al tanque 2". O llénalo a mano.',
      );
      return;
    }
    setErrorTexto(undefined);
    setEntendiendo(true);
    try {
      const propuesta = await interpretar(limpio);
      setIaCaida(false);
      empezar(aplicarPropuesta(propuesta, catalogos, observaciones.current));
    } catch {
      // Sea cual sea el fallo, la salida es la misma: llenar a mano, sin perder el texto
      setIaCaida(true);
      if (inicio) setEditando(false);
      else empezar(INICIO_MANUAL);
    } finally {
      setEntendiendo(false);
    }
  }

  const asistente = (modo: 'inicial' | 'resumen' | 'editando') => (
    <AsistenteIa
      modo={modo}
      texto={texto}
      alCambiarTexto={(t) => {
        setTexto(t);
        setErrorTexto(undefined);
      }}
      ocupado={entendiendo}
      error={errorTexto}
      alEntender={entender}
      alEditar={() => setEditando(true)}
      alLlenarAMano={() => empezar(INICIO_MANUAL)}
    />
  );

  if (!inicio) {
    return <div className="w-full max-w-2xl">{asistente('inicial')}</div>;
  }

  return (
    <RevisionEntrega
      key={version}
      catalogos={catalogos}
      inicio={inicio}
      alCambiarObservaciones={(t) => (observaciones.current = t)}
      encabezado={
        <>
          {iaCaida && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-panel border-2 border-dashed border-carton-borde bg-carton-tenue p-3 font-semibold"
            >
              <TriangleAlert
                className="mt-0.5 size-5 shrink-0 text-carton-borde"
                aria-hidden="true"
              />
              {IA_CAIDA}
            </p>
          )}
          {editando ? (
            asistente('editando')
          ) : texto.trim() ? (
            asistente('resumen')
          ) : (
            <Button variant="enlace" className="self-start px-0" onClick={() => setEditando(true)}>
              <Sparkles aria-hidden="true" />
              Usar el asistente
            </Button>
          )}
        </>
      }
    />
  );
}

import { ArrowRightLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Etiqueta } from '@/components/Etiqueta';
import { EstadoDeCarga } from '@/components/EstadoDeCarga';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { formatearFecha } from '@/shared/formato';
import { useCarga } from '@/shared/useCarga';
import { obtenerFichaPublica } from '../api/lotes';
import { Recorrido } from '../components/Recorrido';

// Ficha que abre el QR: sin navegación, para personal de bodega
export function FichaOrigenPage() {
  const { id = '' } = useParams();
  const {
    datos: ficha,
    error,
    reintentar,
  } = useCarga(`ficha-${id}`, () => obtenerFichaPublica(id));

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-6">
      <Logo />
      <h1 className="text-titulo font-bold">Origen del lote</h1>

      {!ficha ? (
        <EstadoDeCarga error={error} alReintentar={reintentar} />
      ) : (
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_20rem] md:items-start">
          <div className="flex flex-col gap-4">
            <Etiqueta
              codigo={ficha.codigo}
              variedad={ficha.variedad}
              productor={ficha.productor}
              vinedo={ficha.vinedo}
            />
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-panel bg-superficie p-4">
              <dt className="text-tinta-suave">Zona</dt>
              <dd>{ficha.zona}</dd>
              <dt className="text-tinta-suave">Recibido</dt>
              <dd>{formatearFecha(ficha.fechaRecepcion)}</dd>
            </dl>
          </div>

          <div className="flex flex-col gap-4">
            <section aria-labelledby="recorrido-titulo" className="rounded-panel bg-superficie p-4">
              <h2 id="recorrido-titulo" className="mb-3 text-fila font-bold">
                Recorrido
              </h2>
              <Recorrido pasos={ficha.recorrido} />
            </section>
            <Button asChild className="w-full">
              <Link to={`/lotes/${id}`}>
                <ArrowRightLeft aria-hidden="true" />
                Ver saldos y mover
              </Link>
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}

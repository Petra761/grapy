import { useEffect, useState } from 'react';
import { PartyPopper } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { Etiqueta } from '@/components/Etiqueta';
import { EstadoDeCarga } from '@/components/EstadoDeCarga';
import { Button } from '@/components/ui/button';
import { formatearFecha } from '@/shared/formato';
import { useCarga } from '@/shared/useCarga';
import { obtenerLote } from '../api/lotes';
import { BotonDescargarQr, QrLote } from '../components/QrLote';

export function DetallePage() {
  const { id = '' } = useParams();
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const { datos: lote, error, reintentar } = useCarga(`lote-${id}`, () => obtenerLote(id));

  // El saludo solo se ve al llegar desde guardar; se borra del historial para que no vuelva al recargar
  const [recienGuardado] = useState(() => Boolean(ubicacion.state?.recienGuardado));
  useEffect(() => {
    if (ubicacion.state?.recienGuardado) navegar('.', { replace: true, state: null });
  }, [ubicacion.state, navegar]);

  if (!lote) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-titulo font-bold">Lote</h1>
        <EstadoDeCarga error={error} alReintentar={reintentar} />
      </div>
    );
  }

  const datos: [string, string][] = [
    ['Zona', lote.zona],
    ['Recibido', formatearFecha(lote.fechaRecepcion)],
    ['Registro', lote.origenRegistro === 'IA' ? 'Con el asistente' : 'A mano'],
  ];
  if (lote.observaciones) datos.push(['Observaciones', lote.observaciones]);

  return (
    <div className="flex flex-col gap-4">
      {recienGuardado ? (
        <h1 role="status" className="flex items-center gap-2 text-titulo font-bold text-parra">
          <PartyPopper className="size-7 shrink-0" aria-hidden="true" />
          ¡Chura, cumpa! Entrega guardada.
        </h1>
      ) : (
        <h1 className="text-titulo font-bold">Lote {lote.codigo}</h1>
      )}

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_18rem] md:items-start lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Etiqueta
          codigo={lote.codigo}
          variedad={lote.variedad}
          productor={lote.productor}
          vinedo={lote.vinedo}
          kg={lote.pesoKg}
          talon={<QrLote id={lote.id} codigo={lote.codigo} />}
        />

        <div className="flex flex-col gap-4">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-panel bg-superficie p-4">
            {datos.map(([nombre, valor]) => (
              <div key={nombre} className="contents">
                <dt className="text-tinta-suave">{nombre}</dt>
                <dd className="min-w-0 break-words">{valor}</dd>
              </div>
            ))}
          </dl>
          <BotonDescargarQr id={lote.id} codigo={lote.codigo} />
          <Button asChild variant="secundario" className="w-full">
            <Link to="/">Recibir otra entrega</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

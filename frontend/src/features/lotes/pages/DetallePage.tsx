import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { Aviso } from '../../../components/Aviso';
import { Boton } from '../../../components/Boton';
import { EstadoDeCarga } from '../../../components/EstadoDeCarga';
import { formatearFecha, formatearKg } from '../../../shared/formato';
import { useCarga } from '../../../shared/useCarga';
import { obtenerLote } from '../api/lotes';
import { Etiqueta } from '../components/Etiqueta';
import { PanelMover } from '../components/PanelMover';
import { QrLote } from '../components/QrLote';
import { Recorrido } from '../components/Recorrido';
import '../lotes.css';

export function DetallePage() {
  const { id = '' } = useParams();
  const recienGuardado = Boolean(useLocation().state?.recienGuardado);
  const { datos: lote, error, reintentar, reemplazar } = useCarga(id, () => obtenerLote(id));
  const [origenId, setOrigenId] = useState<string>();
  const [movido, setMovido] = useState(false);

  if (!lote) return <EstadoDeCarga error={error} alReintentar={reintentar} />;

  const origen = lote.saldos.find((s) => s.destinoId === origenId);

  return (
    <div className="pila pila--amplia">
      {recienGuardado && <Aviso tipo="exito">¡Chura, cumpa! Entrega guardada.</Aviso>}
      <Etiqueta
        codigo={lote.codigo}
        variedad={lote.variedad}
        productor={lote.productor}
        pesoKg={lote.pesoKg}
      >
        <QrLote id={lote.id} codigo={lote.codigo} />
      </Etiqueta>
      {recienGuardado && (
        <Link className="boton boton--principal" to="/">
          Recibir otra entrega
        </Link>
      )}

      <section className="pila">
        <h2>Dónde está la uva</h2>
        {movido && <Aviso>Traslado guardado.</Aviso>}
        <ul className="lista">
          {lote.saldos.map((saldo) => (
            <li key={saldo.destinoId} className="saldo tarjeta">
              <div>
                <p className="saldo__destino">{saldo.destino}</p>
                <p className="cifra">{formatearKg(saldo.kg)}</p>
              </div>
              <Boton
                variante="secundario"
                aria-label={`Mover desde ${saldo.destino}`}
                onClick={() => {
                  setMovido(false);
                  setOrigenId(saldo.destinoId);
                }}
              >
                Mover
              </Boton>
            </li>
          ))}
        </ul>
      </section>

      <section className="pila">
        <h2>Historial</h2>
        <Recorrido pasos={lote.movimientos} />
      </section>

      <section className="pila">
        <h2>Datos del lote</h2>
        <dl className="datos tarjeta">
          <div>
            <dt>Recibido</dt>
            <dd>{formatearFecha(lote.fechaRecepcion)}</dd>
          </div>
          <div>
            <dt>Zona</dt>
            <dd>{lote.zona}</dd>
          </div>
          <div>
            <dt>Viñedo</dt>
            <dd>{lote.vinedo ?? 'Sin dato'}</dd>
          </div>
          <div>
            <dt>Observaciones</dt>
            <dd>{lote.observaciones ?? 'Sin observaciones'}</dd>
          </div>
          <div>
            <dt>Registro</dt>
            <dd>{lote.origenRegistro === 'IA' ? 'Con asistente' : 'Manual'}</dd>
          </div>
        </dl>
      </section>

      {origen && (
        <PanelMover
          key={origen.destinoId}
          loteId={lote.id}
          origen={origen}
          saldos={lote.saldos}
          alActualizar={reemplazar}
          alTerminar={() => {
            setMovido(true);
            setOrigenId(undefined);
          }}
          alCerrar={() => setOrigenId(undefined)}
        />
      )}
    </div>
  );
}

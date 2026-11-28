import { Link, useParams } from 'react-router';
import { EstadoDeCarga } from '../../../components/EstadoDeCarga';
import { formatearFecha } from '../../../shared/formato';
import { useCarga } from '../../../shared/useCarga';
import { obtenerFichaPublica } from '../api/lotes';
import { Etiqueta } from '../components/Etiqueta';
import { Recorrido } from '../components/Recorrido';
import '../lotes.css';

/** Ficha rápida que abre el QR. */
export function FichaOrigenPage() {
  const { id = '' } = useParams();
  const { datos: ficha, error, reintentar } = useCarga(id, () => obtenerFichaPublica(id));

  if (!ficha) return <EstadoDeCarga error={error} alReintentar={reintentar} />;

  return (
    <div className="pila pila--amplia">
      <Etiqueta codigo={ficha.codigo} variedad={ficha.variedad} productor={ficha.productor} />
      <Link className="boton boton--principal" to={`/lotes/${encodeURIComponent(id)}`}>
        Ver saldos y mover
      </Link>
      <dl className="datos tarjeta">
        <div>
          <dt>Recibido</dt>
          <dd>{formatearFecha(ficha.fechaRecepcion)}</dd>
        </div>
        <div>
          <dt>Zona</dt>
          <dd>{ficha.zona}</dd>
        </div>
        <div>
          <dt>Viñedo</dt>
          <dd>{ficha.vinedo ?? 'Sin dato'}</dd>
        </div>
      </dl>
      <section className="pila">
        <h2>Recorrido de la uva</h2>
        <Recorrido pasos={ficha.recorrido} />
      </section>
    </div>
  );
}

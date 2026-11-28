import { formatearFecha, formatearKg } from '../../../shared/formato';
import type { Paso } from '../types';

export function Recorrido({ pasos }: { pasos: Paso[] }) {
  return (
    <ol className="recorrido">
      {pasos.map((paso, i) => (
        <li key={`${paso.fecha}-${i}`}>
          <p className="recorrido__titulo">
            {paso.origen ? `De ${paso.origen} a ${paso.destino}` : `Recibida en ${paso.destino}`}
          </p>
          <p className="texto-suave">
            {paso.kg !== undefined && <>{formatearKg(paso.kg)}, </>}
            <time dateTime={paso.fecha}>{formatearFecha(paso.fecha)}</time>
          </p>
        </li>
      ))}
    </ol>
  );
}

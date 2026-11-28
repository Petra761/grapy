import type { CampoIa } from '@/shared/tipos';
import type { Borrador } from './types';

/** Las seis filas de la entrega, en el orden en que se dicen. */
export const FILAS: CampoIa[] = ['productor', 'vinedo', 'zona', 'variedad', 'pesoKg', 'destino'];

export const BORRADOR_VACIO: Borrador = {
  productor: '',
  vinedo: '',
  zona: '',
  variedad: '',
  pesoKg: '',
  destino: '',
  observaciones: '',
};

/** La primera fila que falta revisar, después de `desde`, o null si no queda ninguna. */
export function siguientePendiente(
  revisadas: ReadonlySet<CampoIa>,
  desde?: CampoIa,
): CampoIa | null {
  const inicio = desde ? FILAS.indexOf(desde) + 1 : 0;
  const orden = [...FILAS.slice(inicio), ...FILAS.slice(0, inicio)];
  return orden.find((campo) => !revisadas.has(campo)) ?? null;
}

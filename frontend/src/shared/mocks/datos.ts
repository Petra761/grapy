// Datos de ejemplo, no reales. Los ids son los de docs/arquitectura/base-de-datos.md
import type { Catalogos } from '../tipos';

const id = (d: string, n: number) =>
  `${d.repeat(8)}-${d.repeat(4)}-4${d.repeat(3)}-8${d.repeat(3)}-${String(n).padStart(12, '0')}`;

const lista = (grupo: string, nombres: string[]) =>
  nombres.map((nombre, i) => ({ id: id(grupo, i + 1), nombre }));

export const catalogos: Catalogos = {
  productores: lista('1', [
    'Mario Vargas',
    'Elena Tapia',
    'Carlos Aramayo',
    'Rosa Colque',
    'Juan Rueda',
  ]),
  variedades: lista('2', [
    'Tannat',
    'Cabernet Sauvignon',
    'Malbec',
    'Merlot',
    'Syrah',
    'Moscatel de Alejandría',
    'Chardonnay',
    'Sauvignon Blanc',
  ]),
  destinos: lista('3', ['Tanque 1', 'Tanque 2', 'Tanque 3', 'Prensa 1', 'Barrica 1']),
  zonas: ['Uriondo', 'San Lorenzo', 'Valle de la Concepción'],
};

/** uuid v4. `crypto.randomUUID` solo existe en contextos seguros (no en http por la red local). */
export function nuevoId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

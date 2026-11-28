// Datos de ejemplo, no reales. Los ids son los de docs/arquitectura/base-de-datos.md
const id = (d: string, n: number) =>
  `${d.repeat(8)}-${d.repeat(4)}-4${d.repeat(3)}-8${d.repeat(3)}-${String(n).padStart(12, '0')}`;

const lista = (grupo: string, nombres: string[]) =>
  nombres.map((nombre, i) => ({ id: id(grupo, i + 1), nombre }));

export const catalogos = {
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

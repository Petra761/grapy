const kilos = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 2 });
const fechaHora = new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium', timeStyle: 'short' });

/** Peso que avisa sin bloquear: una entrega rara vez pasa de esto. */
export const KG_ALTO = 20_000;

export function formatearKg(kg: number): string {
  return `${kilos.format(kg)} kg`;
}

export function formatearFecha(iso: string): string {
  return fechaHora.format(new Date(iso));
}

/** Convierte lo que escribe una persona ("850", "20.000", "12,5") en kg. Null si no es válido. */
export function leerKg(texto: string): number | null {
  const limpio = texto.replace(/\s/g, '');
  const conMiles = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(limpio);
  const normal = (conMiles ? limpio.replace(/\./g, '') : limpio).replace(',', '.');
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(normal)) return null;
  const valor = Number(normal);
  return valor > 0 ? valor : null;
}

/** Para buscar sin distinguir tildes ni mayúsculas. */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

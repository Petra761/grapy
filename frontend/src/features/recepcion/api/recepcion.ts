import { obtener, publicar } from '@/shared/http';
import type { Catalogos, LoteDetalle, NuevaEntrega, PropuestaIa } from '@/shared/tipos';

export function obtenerCatalogos(): Promise<Catalogos> {
  return obtener<Catalogos>('/api/catalogos');
}

export function crearLote(entrega: NuevaEntrega): Promise<LoteDetalle> {
  return publicar<LoteDetalle>('/api/lotes', entrega);
}

/** Propone los datos de la entrega a partir del texto. No guarda nada. */
export function interpretar(texto: string): Promise<PropuestaIa> {
  return publicar<PropuestaIa>('/api/ia/interpretar', { texto });
}

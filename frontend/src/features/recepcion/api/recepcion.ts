import { obtener, publicar } from '@/shared/http';
import type { Catalogos, LoteDetalle, NuevaEntrega } from '@/shared/tipos';

export function obtenerCatalogos(): Promise<Catalogos> {
  return obtener<Catalogos>('/api/catalogos');
}

export function crearLote(entrega: NuevaEntrega): Promise<LoteDetalle> {
  return publicar<LoteDetalle>('/api/lotes', entrega);
}

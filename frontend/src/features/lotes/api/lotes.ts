import { obtener } from '@/shared/http';
import type { FichaPublica, LoteDetalle } from '@/shared/tipos';

export function obtenerLote(id: string): Promise<LoteDetalle> {
  return obtener<LoteDetalle>(`/api/lotes/${encodeURIComponent(id)}`);
}

/** Lo que ve quien escanea el QR: sin pesos, observaciones ni datos de la IA. */
export function obtenerFichaPublica(id: string): Promise<FichaPublica> {
  return obtener<FichaPublica>(`/api/publico/lotes/${encodeURIComponent(id)}`);
}

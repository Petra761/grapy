import { obtener } from '@/shared/http';
import type { LoteDetalle } from '@/shared/tipos';

export function obtenerLote(id: string): Promise<LoteDetalle> {
  return obtener<LoteDetalle>(`/api/lotes/${encodeURIComponent(id)}`);
}

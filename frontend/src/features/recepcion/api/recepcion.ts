import { obtener } from '@/shared/http';
import type { Catalogos } from '@/shared/tipos';

export function obtenerCatalogos(): Promise<Catalogos> {
  return obtener<Catalogos>('/api/catalogos');
}

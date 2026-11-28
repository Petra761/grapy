import { obtener } from './http';

export interface Opcion {
  id: string;
  nombre: string;
}

export interface Catalogos {
  productores: Opcion[];
  variedades: Opcion[];
  destinos: Opcion[];
  zonas: string[];
}

export function obtenerCatalogos(): Promise<Catalogos> {
  return obtener<Catalogos>('/api/catalogos');
}

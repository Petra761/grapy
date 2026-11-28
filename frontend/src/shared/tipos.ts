// Tipos del contrato de la API (docs/arquitectura/base-de-datos.md)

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

export interface LoteResumen {
  id: string;
  codigo: string;
  productor: string;
  variedad: string;
  pesoKg: number;
  fechaRecepcion: string;
}

export interface Saldo {
  destinoId: string;
  destino: string;
  kg: number;
}

export interface Movimiento {
  origen: string | null;
  destino: string;
  kg: number;
  fecha: string;
}

export interface LoteDetalle extends LoteResumen {
  zona: string;
  vinedo: string | null;
  observaciones: string | null;
  origenRegistro: 'Manual' | 'IA';
  saldos: Saldo[];
  movimientos: Movimiento[];
}

export interface FichaPublica {
  codigo: string;
  productor: string;
  vinedo: string | null;
  zona: string;
  variedad: string;
  fechaRecepcion: string;
  recorrido: Omit<Movimiento, 'kg'>[];
}

export interface NuevaEntrega {
  productorId: string;
  variedadId: string;
  zona: string;
  vinedo: string | null;
  pesoKg: number;
  destinoId: string;
  observaciones: string | null;
  registroIaId: string | null;
}

export interface Traslado {
  origenId: string;
  destinoId: string;
  kg: number;
}

/** Nombres de campo que usa la IA en sus respuestas y en `faltantes`. */
export type CampoIa = 'productor' | 'vinedo' | 'zona' | 'variedad' | 'pesoKg' | 'destino';

export interface CampoPropuesto {
  valor: string | number | null;
  id: string | null;
  /** La declara el modelo y no está calibrada; puede no venir. */
  confianza: number | null;
  porVerificar: boolean;
}

export type PropuestaIa = Record<CampoIa, CampoPropuesto> & {
  registroIaId: string;
  faltantes: CampoIa[];
  ambiguedades: string[];
};

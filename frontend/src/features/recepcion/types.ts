/** Nombres de campo que usa la API de la IA en faltantes y campos corregidos. */
export type CampoIa = 'productor' | 'vinedo' | 'zona' | 'variedad' | 'pesoKg' | 'destino';

export interface CampoPropuesto {
  valor: string | number | null;
  id: string | null;
  confianza: number;
  porVerificar: boolean;
}

export type Propuesta = Record<CampoIa, CampoPropuesto> & {
  registroIaId: string;
  faltantes: string[];
  ambiguedades: string[];
};

/** Lo que la persona está escribiendo. Los selectores guardan ids. */
export interface Borrador {
  productor: string;
  vinedo: string;
  zona: string;
  variedad: string;
  pesoKg: string;
  destino: string;
  observaciones: string;
}

export interface MarcasIa {
  registroIaId: string | null;
  porVerificar: CampoIa[];
  faltantes: CampoIa[];
  /** Lo que entendió la IA cuando no coincide con ninguna opción de la lista. */
  sugerencias: Partial<Record<CampoIa, string>>;
  ambiguedades: string[];
}

export type Errores = Partial<Record<keyof Borrador, string>>;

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

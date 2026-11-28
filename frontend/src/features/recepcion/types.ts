import type { CampoIa } from '@/shared/tipos';

/** Lo que la persona va llenando. Las listas guardan ids; el peso, el texto tal cual se escribió. */
export type Borrador = Record<CampoIa, string> & { observaciones: string };

export type Errores = Partial<Record<CampoIa, string>>;

/** Lo que dejó la IA para que la persona lo revise. */
export interface MarcasIa {
  registroIaId: string | null;
  porVerificar: CampoIa[];
  /** Lo que entendió la IA cuando no coincide con ninguna opción de la lista. */
  sugerencias: Partial<Record<CampoIa, string>>;
  faltantes: CampoIa[];
  ambiguedades: string[];
}

/** Estado con el que arranca la revisión: vacío (a mano) o con la propuesta de la IA. */
export interface InicioRevision {
  borrador: Borrador;
  revisadas: CampoIa[];
  marcas: MarcasIa;
}

import type { CampoIa } from '@/shared/tipos';

/** Lo que la persona va llenando. Las listas guardan ids; el peso, el texto tal cual se escribió. */
export type Borrador = Record<CampoIa, string> & { observaciones: string };

export type Errores = Partial<Record<CampoIa, string>>;

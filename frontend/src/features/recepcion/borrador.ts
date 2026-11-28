import type { Catalogos } from '../../shared/catalogos';
import { leerKg } from '../../shared/formato';
import type { Borrador, CampoIa, Errores, MarcasIa, NuevaEntrega, Propuesta } from './types';

export const PESO_DE_ALERTA_KG = 20000;

export const BORRADOR_VACIO: Borrador = {
  productor: '',
  vinedo: '',
  zona: '',
  variedad: '',
  pesoKg: '',
  destino: '',
  observaciones: '',
};

export const SIN_MARCAS: MarcasIa = {
  registroIaId: null,
  porVerificar: [],
  faltantes: [],
  sugerencias: {},
  ambiguedades: [],
};

export const NOMBRES: Record<keyof Borrador, string> = {
  productor: 'Productor',
  vinedo: 'Viñedo',
  zona: 'Zona',
  variedad: 'Variedad',
  pesoKg: 'Peso en kg',
  destino: 'Destino',
  observaciones: 'Observaciones',
};

export const PREGUNTAS: Record<CampoIa, string> = {
  productor: '¿Quién entregó la uva?',
  vinedo: '¿De qué viñedo viene?',
  zona: '¿De qué zona viene?',
  variedad: '¿Qué variedad es?',
  pesoKg: '¿Cuántos kilos pesa?',
  destino: '¿A qué destino va?',
};

const CAMPOS_IA = Object.keys(PREGUNTAS) as CampoIa[];

/** Pasa la propuesta de la IA al formulario. Conserva las observaciones ya escritas. */
export function aplicarPropuesta(
  anterior: Borrador,
  propuesta: Propuesta,
  catalogos: Catalogos,
): { borrador: Borrador; marcas: MarcasIa } {
  const borrador: Borrador = { ...BORRADOR_VACIO, observaciones: anterior.observaciones };
  const marcas: MarcasIa = {
    registroIaId: propuesta.registroIaId,
    porVerificar: [],
    faltantes: CAMPOS_IA.filter((campo) => propuesta.faltantes.includes(campo)),
    sugerencias: {},
    ambiguedades: propuesta.ambiguedades,
  };

  for (const campo of CAMPOS_IA) {
    const { valor, id, porVerificar } = propuesta[campo];
    if (valor === null) continue;
    if (campo === 'productor' || campo === 'variedad' || campo === 'destino') {
      borrador[campo] = id ?? '';
    } else if (campo === 'zona') {
      borrador.zona = catalogos.zonas.includes(String(valor)) ? String(valor) : '';
    } else {
      borrador[campo] = String(valor).replace('.', ',');
    }
    if (porVerificar) marcas.porVerificar.push(campo);
    if (!borrador[campo]) marcas.sugerencias[campo] = String(valor);
  }

  return { borrador, marcas };
}

export function validar(borrador: Borrador): Errores {
  const errores: Errores = {};
  if (!borrador.productor) errores.productor = 'Elige quién entregó la uva.';
  if (!borrador.zona) errores.zona = 'Elige la zona.';
  if (!borrador.variedad) errores.variedad = 'Elige la variedad.';
  if (!borrador.destino) errores.destino = 'Elige a qué destino va.';
  if (leerKg(borrador.pesoKg) === null) {
    errores.pesoKg = 'Escribe el peso en kg, mayor que cero. Por ejemplo: 850 o 850,5.';
  }
  return errores;
}

/** Solo se llama con un borrador que ya pasó la validación. */
export function aEntrega(borrador: Borrador, registroIaId: string | null): NuevaEntrega {
  return {
    productorId: borrador.productor,
    variedadId: borrador.variedad,
    zona: borrador.zona,
    vinedo: borrador.vinedo.trim() || null,
    pesoKg: leerKg(borrador.pesoKg) ?? 0,
    destinoId: borrador.destino,
    observaciones: borrador.observaciones.trim() || null,
    registroIaId,
  };
}

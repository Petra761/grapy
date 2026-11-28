import { formatearKg, KG_ALTO, leerKg } from '@/shared/formato';
import type { CampoIa, Catalogos, NuevaEntrega, Opcion, PropuestaIa } from '@/shared/tipos';
import type { Borrador, Errores, InicioRevision, MarcasIa } from './types';

/** Las seis filas de la entrega, en el orden en que se dicen. */
export const FILAS: CampoIa[] = ['productor', 'vinedo', 'zona', 'variedad', 'pesoKg', 'destino'];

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
  sugerencias: {},
  faltantes: [],
  ambiguedades: [],
};

/** Revisión a mano: todo vacío, sin marcas de la IA. */
export const INICIO_MANUAL: InicioRevision = {
  borrador: BORRADOR_VACIO,
  revisadas: [],
  marcas: SIN_MARCAS,
};

/**
 * Pasa la propuesta de la IA a la revisión. Lo que coincide con las listas y no es dudoso queda
 * revisado; lo dudoso o que no está en la lista queda abierto y por verificar.
 */
export function aplicarPropuesta(
  p: PropuestaIa,
  catalogos: Catalogos,
  observaciones: string,
): InicioRevision {
  const borrador: Borrador = { ...BORRADOR_VACIO, observaciones };
  const sugerencias: MarcasIa['sugerencias'] = {};

  const conLista = (campo: 'productor' | 'variedad' | 'destino', opciones: Opcion[]) => {
    const { valor, id } = p[campo];
    if (id && opciones.some((o) => o.id === id)) borrador[campo] = id;
    else if (valor !== null) sugerencias[campo] = String(valor);
  };
  conLista('productor', catalogos.productores);
  conLista('variedad', catalogos.variedades);
  conLista('destino', catalogos.destinos);

  const zona = p.zona.valor === null ? null : String(p.zona.valor);
  if (zona && catalogos.zonas.includes(zona)) borrador.zona = zona;
  else if (zona) sugerencias.zona = zona;

  if (p.vinedo.valor !== null) borrador.vinedo = String(p.vinedo.valor);
  // El peso llega en número; se muestra como se escribe aquí: "12,5"
  if (typeof p.pesoKg.valor === 'number')
    borrador.pesoKg = String(p.pesoKg.valor).replace('.', ',');

  const porVerificar = FILAS.filter((c) => p[c].porVerificar || sugerencias[c] !== undefined);
  // Revisado: tiene dato y no es dudoso. El viñedo es opcional: si no vino, no hace falta abrirlo.
  const revisadas = FILAS.filter(
    (c) => (borrador[c] !== '' || c === 'vinedo') && !porVerificar.includes(c),
  );

  return {
    borrador,
    revisadas,
    marcas: {
      registroIaId: p.registroIaId,
      porVerificar,
      sugerencias,
      faltantes: p.faltantes.filter((c) => c !== 'vinedo'),
      ambiguedades: p.ambiguedades,
    },
  };
}

/** Cada error dice cómo arreglarlo. El viñedo y las observaciones son opcionales. */
export function validar(b: Borrador): Errores {
  const errores: Errores = {};
  if (!b.productor) errores.productor = 'Elige quién entrega la uva.';
  if (!b.zona) errores.zona = 'Elige la zona.';
  if (!b.variedad) errores.variedad = 'Elige la variedad.';
  if (!b.pesoKg.trim()) errores.pesoKg = 'Escribe el peso en kg, por ejemplo 850.';
  else if (leerKg(b.pesoKg) === null)
    errores.pesoKg = 'Escribe solo el número de kg, por ejemplo 850, 20.000 o 12,5.';
  if (!b.destino) errores.destino = 'Elige a qué destino entra la uva.';
  return errores;
}

/** Aviso que no bloquea: un peso poco común. */
export function avisoDePeso(texto: string): string | undefined {
  const kg = leerKg(texto);
  return kg !== null && kg > KG_ALTO
    ? `Más de ${formatearKg(KG_ALTO)} es poco común. Revisa que el peso esté bien.`
    : undefined;
}

/** Lo que se envía a la API. Llamar solo después de `validar` sin errores. */
export function aEntrega(b: Borrador, registroIaId: string | null): NuevaEntrega {
  return {
    productorId: b.productor,
    variedadId: b.variedad,
    zona: b.zona,
    vinedo: b.vinedo.trim() || null,
    pesoKg: leerKg(b.pesoKg) ?? 0,
    destinoId: b.destino,
    observaciones: b.observaciones.trim() || null,
    registroIaId,
  };
}

/** La primera fila que falta revisar, después de `desde`, o null si no queda ninguna. */
export function siguientePendiente(
  revisadas: ReadonlySet<CampoIa>,
  desde?: CampoIa,
): CampoIa | null {
  const inicio = desde ? FILAS.indexOf(desde) + 1 : 0;
  const orden = [...FILAS.slice(inicio), ...FILAS.slice(0, inicio)];
  return orden.find((campo) => !revisadas.has(campo)) ?? null;
}

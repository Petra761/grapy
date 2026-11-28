// Imitación simple del asistente para desarrollar sin backend. No es la IA real.
import { leerKg, normalizar } from '../formato';
import type { CampoIa, CampoPropuesto, Opcion, PropuestaIa } from '../tipos';
import { catalogos, nuevoId } from './datos';

/** Un campo de la lista sin coincidencia siempre queda por verificar (contrato de la API). */
const campo = (
  valor: string | number | null,
  id: string | null = null,
  confianza = 0.95,
  sinCoincidencia = false,
): CampoPropuesto => ({
  valor,
  id,
  confianza: valor === null ? 0 : confianza,
  porVerificar: valor !== null && (confianza < 0.8 || sinCoincidencia),
});

export function interpretarSimulado(texto: string): PropuestaIa {
  const plano = normalizar(texto);
  const buscar = (opciones: Opcion[]) => opciones.find((o) => plano.includes(normalizar(o.nombre)));

  const productor = buscar(catalogos.productores);
  const desconocido = /\b[Dd](?:on|oña)\s+(\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)?)/u.exec(texto)?.[1];
  const variedad = buscar(catalogos.variedades);
  const destino = buscar(catalogos.destinos);
  const zona = catalogos.zonas.find((z) => plano.includes(normalizar(z)));
  const vinedo = /el molino/i.test(texto) ? 'El Molino' : null;
  // "20.000 kilos" son veinte mil y "12,5 kg" son doce y medio
  const pesos = [
    ...plano.matchAll(/(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?)\s*(?:kilos|kg)/g),
  ]
    .map((m) => leerKg(m[1]))
    .filter((kg): kg is number => kg !== null);

  const propuesta: Record<CampoIa, CampoPropuesto> = {
    productor: productor
      ? campo(productor.nombre, productor.id)
      : campo(desconocido ?? null, null, 0.6, true),
    vinedo: campo(vinedo, null, 0.7),
    zona: campo(zona ?? null),
    variedad: campo(variedad?.nombre ?? null, variedad?.id ?? null),
    pesoKg: campo(pesos[0] ?? null, null, pesos.length > 1 ? 0.5 : 0.97),
    destino: campo(destino?.nombre ?? null, destino?.id ?? null),
  };

  return {
    registroIaId: nuevoId(),
    ...propuesta,
    faltantes: (Object.keys(propuesta) as CampoIa[]).filter((c) => propuesta[c].valor === null),
    ambiguedades:
      pesos.length > 1
        ? [`Se mencionan varios pesos: ${pesos.join(' y ')} kg. Confirma cuál es.`]
        : [],
  };
}

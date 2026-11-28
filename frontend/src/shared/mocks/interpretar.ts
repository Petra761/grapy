// Imitación simple del asistente para desarrollar sin backend. No es la IA real.
import { catalogos } from './datos';

const normalizar = (t: string) =>
  t
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const campo = (valor: string | number | null, id: string | null = null, confianza = 0.95) => ({
  valor,
  id,
  confianza: valor === null ? 0 : confianza,
  porVerificar: valor !== null && confianza < 0.8,
});

export function interpretarSimulado(texto: string) {
  const plano = normalizar(texto);
  const buscar = (opciones: { id: string; nombre: string }[]) =>
    opciones.find((o) => plano.includes(normalizar(o.nombre)));

  const productor = buscar(catalogos.productores);
  const desconocido = /\b[Dd](?:on|oña)\s+(\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)?)/u.exec(texto)?.[1];
  const variedad = buscar(catalogos.variedades);
  const destino = buscar(catalogos.destinos);
  const zona = catalogos.zonas.find((z) => plano.includes(normalizar(z)));
  const vinedo = /el molino/i.test(texto) ? 'El Molino' : null;
  const pesos = [...plano.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:kilos|kg)/g)].map((m) =>
    Number(m[1].replace(',', '.')),
  );

  const propuesta = {
    productor: productor
      ? campo(productor.nombre, productor.id)
      : campo(desconocido ?? null, null, 0.6),
    vinedo: campo(vinedo, null, 0.7),
    zona: campo(zona ?? null),
    variedad: campo(variedad?.nombre ?? null, variedad?.id ?? null),
    pesoKg: campo(pesos[0] ?? null, null, pesos.length > 1 ? 0.5 : 0.97),
    destino: campo(destino?.nombre ?? null, destino?.id ?? null),
  };

  return {
    registroIaId: `ia-${Date.now()}`,
    ...propuesta,
    faltantes: Object.entries(propuesta)
      .filter(([, c]) => c.valor === null)
      .map(([nombre]) => nombre),
    ambiguedades:
      pesos.length > 1
        ? [`Se mencionan varios pesos: ${pesos.join(' y ')} kg. Confirma cuál es.`]
        : [],
  };
}

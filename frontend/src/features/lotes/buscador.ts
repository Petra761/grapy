import type { LoteResumen } from '../../shared/tipos';

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

export function buscarLotes(lotes: LoteResumen[], texto: string): LoteResumen[] {
  const busqueda = normalizar(texto).trim();
  if (!busqueda) return lotes;

  return lotes.filter((lote) =>
    [lote.codigo, lote.productor, lote.variedad].some((valor) =>
      normalizar(valor).includes(busqueda),
    ),
  );
}

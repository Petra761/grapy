import type { KeyboardEvent } from 'react';

export type Pestana = 'asistente' | 'manual';

const PESTANAS: { clave: Pestana; texto: string }[] = [
  { clave: 'asistente', texto: 'Con asistente' },
  { clave: 'manual', texto: 'Manual' },
];

export function Pestanas({
  activa,
  alCambiar,
}: {
  activa: Pestana;
  alCambiar(pestana: Pestana): void;
}) {
  function alPulsarTecla(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key !== 'ArrowLeft' && evento.key !== 'ArrowRight') return;
    evento.preventDefault();
    const otra = activa === 'asistente' ? 'manual' : 'asistente';
    alCambiar(otra);
    document.getElementById(`pestana-${otra}`)?.focus();
  }

  return (
    <div
      className="pestanas"
      role="tablist"
      aria-label="Forma de registrar"
      onKeyDown={alPulsarTecla}
    >
      {PESTANAS.map(({ clave, texto }) => (
        <button
          key={clave}
          type="button"
          role="tab"
          id={`pestana-${clave}`}
          aria-selected={activa === clave}
          aria-controls="panel-recepcion"
          tabIndex={activa === clave ? 0 : -1}
          onClick={() => alCambiar(clave)}
        >
          {texto}
        </button>
      ))}
    </div>
  );
}

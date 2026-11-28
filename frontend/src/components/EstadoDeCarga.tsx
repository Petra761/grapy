import { Aviso } from './Aviso';
import { Boton } from './Boton';

/** Carga y error de una pantalla o panel que pide datos. */
export function EstadoDeCarga({ error, alReintentar }: { error?: string; alReintentar(): void }) {
  if (!error) {
    return (
      <p className="texto-suave" role="status">
        Cargando…
      </p>
    );
  }
  return (
    <div className="pila">
      <Aviso tipo="error">{error}</Aviso>
      <Boton variante="secundario" onClick={alReintentar}>
        Reintentar
      </Boton>
    </div>
  );
}

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Boton } from '../../../components/Boton';
import { AreaDeTexto } from '../../../components/Campos';

interface Props {
  texto: string;
  alCambiarTexto(texto: string): void;
  ocupado: boolean;
  alEntender(): void;
}

export function AsistenteIa({ texto, alCambiarTexto, ocupado, alEntender }: Props) {
  const [error, setError] = useState<string>();

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (!texto.trim()) {
      setError('Escribe la entrega antes de pulsar Entender.');
      return;
    }
    alEntender();
  }

  return (
    <form className="pila" onSubmit={enviar} noValidate>
      <AreaDeTexto
        etiqueta="Escribe la entrega"
        ayuda="Ejemplo: Don Mario Vargas, El Molino, Uriondo, Tannat, 850 kilos al Tanque 2"
        error={error}
        value={texto}
        onChange={(e) => {
          setError(undefined);
          alCambiarTexto(e.target.value);
        }}
      />
      <Boton type="submit" ocupado={ocupado}>
        {ocupado ? 'Entendiendo…' : 'Entender'}
      </Boton>
    </form>
  );
}

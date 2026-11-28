import type { FormEvent } from 'react';
import { Aviso } from '../../../components/Aviso';
import { Boton } from '../../../components/Boton';
import { AreaDeTexto, Campo, Selector } from '../../../components/Campos';
import type { Catalogos, Opcion } from '../../../shared/catalogos';
import { leerKg } from '../../../shared/formato';
import { PESO_DE_ALERTA_KG, PREGUNTAS } from '../borrador';
import type { Borrador, CampoIa, Errores, MarcasIa } from '../types';

interface Props {
  catalogos: Catalogos;
  borrador: Borrador;
  marcas: MarcasIa;
  errores: Errores;
  alCambiar(campo: keyof Borrador, valor: string): void;
  alEnviar(): void;
}

const comoOpciones = (lista: Opcion[]) => lista.map((o) => ({ valor: o.id, texto: o.nombre }));

export function FormularioEntrega(props: Props) {
  const { catalogos, borrador, marcas, errores, alCambiar, alEnviar } = props;

  function ayuda(campo: CampoIa): string | undefined {
    if (borrador[campo]) return undefined;
    const sugerencia = marcas.sugerencias[campo];
    if (sugerencia) return `El asistente entendió "${sugerencia}", que no está en la lista.`;
    return marcas.faltantes.includes(campo) ? PREGUNTAS[campo] : undefined;
  }

  const comun = (campo: CampoIa) => ({
    name: campo,
    value: borrador[campo],
    error: errores[campo],
    ayuda: ayuda(campo),
    porVerificar: marcas.porVerificar.includes(campo),
    onChange: (e: { target: { value: string } }) => alCambiar(campo, e.target.value),
  });

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    alEnviar();
  }

  const peso = leerKg(borrador.pesoKg);

  return (
    <form className="pila" onSubmit={enviar} noValidate>
      <Selector
        etiqueta="Productor"
        required
        opciones={comoOpciones(catalogos.productores)}
        {...comun('productor')}
      />
      <Campo etiqueta="Viñedo" opcional autoComplete="off" {...comun('vinedo')} />
      <Selector
        etiqueta="Zona"
        required
        opciones={catalogos.zonas.map((z) => ({ valor: z, texto: z }))}
        {...comun('zona')}
      />
      <Selector
        etiqueta="Variedad"
        required
        opciones={comoOpciones(catalogos.variedades)}
        {...comun('variedad')}
      />
      <Campo
        etiqueta="Peso en kg"
        required
        inputMode="decimal"
        autoComplete="off"
        {...comun('pesoKg')}
      />
      {peso !== null && peso > PESO_DE_ALERTA_KG && (
        <Aviso tipo="verificar">Pasa de 20.000 kg. Revisa que el peso esté bien.</Aviso>
      )}
      <Selector
        etiqueta="Destino"
        required
        opciones={comoOpciones(catalogos.destinos)}
        {...comun('destino')}
      />
      <AreaDeTexto
        etiqueta="Observaciones"
        opcional
        name="observaciones"
        value={borrador.observaciones}
        onChange={(e) => alCambiar('observaciones', e.target.value)}
      />
      <Boton type="submit">Revisar entrega</Boton>
    </form>
  );
}

import { useEffect, useRef } from 'react';
import { Aviso } from '../../../components/Aviso';
import { Boton } from '../../../components/Boton';
import type { Catalogos, Opcion } from '../../../shared/catalogos';
import { formatearKg, leerKg } from '../../../shared/formato';
import { NOMBRES, PESO_DE_ALERTA_KG } from '../borrador';
import type { Borrador, MarcasIa } from '../types';

interface Props {
  catalogos: Catalogos;
  borrador: Borrador;
  marcas: MarcasIa;
  guardando: boolean;
  error?: string;
  alCorregir(): void;
  alGuardar(): void;
}

export function ResumenEntrega(props: Props) {
  const { catalogos, borrador, marcas, guardando, error, alCorregir, alGuardar } = props;
  const titulo = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    titulo.current?.focus();
  }, []);

  const nombre = (lista: Opcion[], id: string) => lista.find((o) => o.id === id)?.nombre ?? '';
  const peso = leerKg(borrador.pesoKg) ?? 0;

  const filas: [keyof Borrador, string][] = [
    ['productor', nombre(catalogos.productores, borrador.productor)],
    ['vinedo', borrador.vinedo.trim() || 'Sin dato'],
    ['zona', borrador.zona],
    ['variedad', nombre(catalogos.variedades, borrador.variedad)],
    ['pesoKg', formatearKg(peso)],
    ['destino', nombre(catalogos.destinos, borrador.destino)],
    ['observaciones', borrador.observaciones.trim() || 'Sin observaciones'],
  ];

  const sinRevisar = marcas.porVerificar.map((campo) => NOMBRES[campo]);

  return (
    <div className="pila">
      <h1 ref={titulo} tabIndex={-1}>
        Revisa antes de guardar
      </h1>
      {sinRevisar.length > 0 && (
        <Aviso tipo="verificar">Todavía por verificar: {sinRevisar.join(', ')}.</Aviso>
      )}
      {peso > PESO_DE_ALERTA_KG && (
        <Aviso tipo="verificar">Pasa de 20.000 kg. Revisa que el peso esté bien.</Aviso>
      )}
      <dl className="datos tarjeta">
        {filas.map(([campo, valor]) => (
          <div key={campo}>
            <dt>{NOMBRES[campo]}</dt>
            <dd>
              {valor}
              {marcas.porVerificar.some((c) => c === campo) && (
                <span className="campo__marca">Por verificar</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {error && <Aviso tipo="error">No se pudo guardar. Tus datos siguen aquí. {error}</Aviso>}
      <Boton variante="confirmar" ocupado={guardando} onClick={alGuardar}>
        {guardando ? 'Guardando…' : 'Guardar entrega'}
      </Boton>
      <Boton variante="secundario" disabled={guardando} onClick={alCorregir}>
        Corregir
      </Boton>
    </div>
  );
}

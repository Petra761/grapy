import type { ReactNode } from 'react';
import { formatearKg } from '../../../shared/formato';

interface Props {
  codigo: string;
  variedad: string;
  productor: string;
  pesoKg?: number;
  /** Normalmente el QR. */
  children?: ReactNode;
}

/** El sello de grapy: la etiqueta que se colgaría en la carga. */
export function Etiqueta({ codigo, variedad, productor, pesoKg, children }: Props) {
  return (
    <article className="etiqueta">
      <div className="etiqueta__franja" aria-hidden="true" />
      <div className="etiqueta__cuerpo">
        <h1 className="etiqueta__codigo">{codigo}</h1>
        <p className="etiqueta__variedad">{variedad}</p>
        <p>{productor}</p>
        {pesoKg !== undefined && <p className="etiqueta__peso">{formatearKg(pesoKg)}</p>}
        {children}
      </div>
    </article>
  );
}

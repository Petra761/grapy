import type { ButtonHTMLAttributes } from 'react';
import './Boton.css';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: 'principal' | 'confirmar' | 'secundario';
  ocupado?: boolean;
}

export function Boton({
  variante = 'principal',
  ocupado = false,
  type = 'button',
  disabled,
  className = '',
  ...resto
}: Props) {
  return (
    <button
      {...resto}
      type={type}
      className={`boton boton--${variante} ${className}`}
      disabled={disabled || ocupado}
      aria-busy={ocupado || undefined}
    />
  );
}

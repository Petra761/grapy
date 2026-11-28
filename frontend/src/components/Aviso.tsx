import type { ReactNode } from 'react';
import './Aviso.css';

type Tipo = 'informacion' | 'exito' | 'verificar' | 'error';

export function Aviso({ tipo = 'informacion', children }: { tipo?: Tipo; children: ReactNode }) {
  return (
    <div className={`aviso aviso--${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}

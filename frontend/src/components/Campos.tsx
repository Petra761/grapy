import { useId } from 'react';
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import './Campos.css';

interface Comun {
  etiqueta: string;
  opcional?: boolean;
  ayuda?: string;
  error?: string;
  porVerificar?: boolean;
}

interface PropsControl {
  id: string;
  'aria-invalid': true | undefined;
  'aria-describedby': string | undefined;
}

function Envoltura({
  etiqueta,
  opcional,
  ayuda,
  error,
  porVerificar,
  children,
}: Comun & { children: (control: PropsControl) => ReactNode }) {
  const id = useId();
  const idNota = `${id}-nota`;
  const estado = error ? 'campo--error' : porVerificar ? 'campo--verificar' : '';
  const hayNota = Boolean(ayuda || error);

  return (
    <div className={`campo ${estado}`}>
      <div className="campo__cabecera">
        <label htmlFor={id}>
          {etiqueta}
          {opcional && <span className="campo__opcional"> (opcional)</span>}
        </label>
        {porVerificar && <span className="campo__marca">Por verificar</span>}
      </div>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': hayNota ? idNota : undefined,
      })}
      {hayNota && (
        <p id={idNota} className="campo__nota">
          {error ?? ayuda}
        </p>
      )}
    </div>
  );
}

export function Campo({
  etiqueta,
  opcional,
  ayuda,
  error,
  porVerificar,
  ...resto
}: Comun & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Envoltura {...{ etiqueta, opcional, ayuda, error, porVerificar }}>
      {(control) => <input type="text" {...resto} {...control} />}
    </Envoltura>
  );
}

export function AreaDeTexto({
  etiqueta,
  opcional,
  ayuda,
  error,
  porVerificar,
  ...resto
}: Comun & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Envoltura {...{ etiqueta, opcional, ayuda, error, porVerificar }}>
      {(control) => <textarea rows={3} {...resto} {...control} />}
    </Envoltura>
  );
}

export function Selector({
  etiqueta,
  opcional,
  ayuda,
  error,
  porVerificar,
  opciones,
  ...resto
}: Comun &
  SelectHTMLAttributes<HTMLSelectElement> & { opciones: { valor: string; texto: string }[] }) {
  return (
    <Envoltura {...{ etiqueta, opcional, ayuda, error, porVerificar }}>
      {(control) => (
        <select {...resto} {...control}>
          <option value="">Elige una opción</option>
          {opciones.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.texto}
            </option>
          ))}
        </select>
      )}
    </Envoltura>
  );
}

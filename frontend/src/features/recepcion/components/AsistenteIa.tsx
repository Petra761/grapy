import type { FormEvent } from 'react';
import { CircleAlert, Pencil, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface Props {
  /** inicial: primer paso; resumen: ya entendió; editando: cambiar el texto ya entendido. */
  modo: 'inicial' | 'resumen' | 'editando';
  texto: string;
  alCambiarTexto: (texto: string) => void;
  ocupado: boolean;
  error?: string;
  alEntender: () => void;
  alEditar: () => void;
  alLlenarAMano: () => void;
}

/** El texto que la persona escribe o dicta para que la IA proponga los datos. */
export function AsistenteIa(props: Props) {
  const { modo, texto, alCambiarTexto, ocupado, error, alEntender, alEditar, alLlenarAMano } =
    props;

  if (modo === 'resumen') {
    return (
      <section
        aria-label="Lo que escribiste"
        className="flex flex-col items-start gap-3 rounded-panel bg-superficie p-4 sm:flex-row sm:justify-between"
      >
        <div className="min-w-0">
          <p className="text-ayuda text-tinta-suave">Lo que escribiste</p>
          <p className="break-words">{texto}</p>
        </div>
        <Button variant="secundario" onClick={alEditar}>
          <Pencil aria-hidden="true" />
          Cambiar texto
        </Button>
      </section>
    );
  }

  const inicial = modo === 'inicial';
  const alEnviar = (e: FormEvent) => {
    e.preventDefault();
    alEntender();
  };

  return (
    <form
      onSubmit={alEnviar}
      className="flex flex-col gap-3 rounded-panel bg-superficie p-4"
      aria-busy={ocupado || undefined}
    >
      <div className="flex flex-col gap-1">
        <Label htmlFor="texto-entrega" className="text-fila font-semibold text-tinta">
          Cuéntame la entrega
        </Label>
        <p id="texto-ayuda" className="text-ayuda text-tinta-suave">
          Quién la trae, viñedo, zona, variedad, kilos y a qué destino va. Puedes dictar con el
          micrófono del teclado.
        </p>
      </div>
      <Textarea
        id="texto-entrega"
        value={texto}
        onChange={(e) => alCambiarTexto(e.target.value)}
        disabled={ocupado}
        rows={4}
        autoFocus={!inicial}
        placeholder="Ej.: Don Mario Vargas, El Molino, Uriondo, Tannat, 850 kilos al tanque 2"
        aria-describedby={error ? 'texto-ayuda texto-error' : 'texto-ayuda'}
        aria-invalid={error ? true : undefined}
        className="min-h-32 text-fila"
      />
      {error && (
        <p id="texto-error" className="flex items-start gap-2 font-semibold text-error">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      <p role="status" className="text-ayuda text-tinta-suave empty:hidden">
        {ocupado ? 'Entendiendo… Esto puede tardar unos segundos.' : ''}
      </p>

      {inicial ? (
        <>
          <Button type="button" variant="enlace" className="self-center" onClick={alLlenarAMano}>
            Llenar a mano
          </Button>
          {/* En celular, la única acción principal queda fija encima de la barra de navegación */}
          <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] -mx-4 -mb-4 rounded-b-panel bg-superficie px-4 py-3 md:static md:m-0 md:p-0">
            <Button type="submit" className="w-full" ocupado={ocupado}>
              <Sparkles aria-hidden="true" />
              Entender
            </Button>
          </div>
        </>
      ) : (
        // Al cambiar el texto, la acción principal sigue siendo Guardar entrega
        <Button type="submit" variant="secundario" className="self-start" ocupado={ocupado}>
          <Sparkles aria-hidden="true" />
          Entender de nuevo
        </Button>
      )}
    </form>
  );
}

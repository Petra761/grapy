import { CircleAlert, LoaderCircle, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Mientras no hay datos: cargando, o el error con "Reintentar". */
export function EstadoDeCarga({
  error,
  alReintentar,
}: {
  error?: string;
  alReintentar: () => void;
}) {
  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-3 rounded-panel border-2 border-error bg-superficie p-4"
      >
        <p className="flex items-start gap-2 font-semibold text-error">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {error}
        </p>
        <Button variant="secundario" onClick={alReintentar}>
          <RotateCw aria-hidden="true" />
          Reintentar
        </Button>
      </div>
    );
  }
  return (
    <p role="status" className="flex items-center gap-2 py-6 text-tinta-suave">
      <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
      Cargando…
    </p>
  );
}

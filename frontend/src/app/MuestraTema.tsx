import { CircleAlert } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';

// Página temporal del hito 1 para revisar el tema. Se reemplaza por las rutas en el hito 2.
const colores = [
  ['fondo', 'bg-fondo'],
  ['superficie', 'bg-superficie'],
  ['tinta', 'bg-tinta'],
  ['tinta-suave', 'bg-tinta-suave'],
  ['borde', 'bg-borde'],
  ['tannat', 'bg-tannat'],
  ['tannat-tenue', 'bg-tannat-tenue'],
  ['parra', 'bg-parra'],
  ['carton', 'bg-carton'],
  ['carton-tenue', 'bg-carton-tenue'],
  ['carton-borde', 'bg-carton-borde'],
  ['error', 'bg-error'],
] as const;

export function MuestraTema() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-6">
      <Logo />

      <section className="flex flex-col gap-3">
        <h1 className="text-titulo font-bold">¿Qué llegó, cumpa?</h1>
        <p className="text-codigo font-extrabold font-stretch-70% tabular-nums text-tannat">
          L-2026-0001
        </p>
        <p className="text-fila font-semibold">Tannat · Mario Vargas</p>
        <p>Texto normal para campos y párrafos, en Archivo.</p>
        <p className="text-ayuda text-tinta-suave">Ayuda: puedes dictar con el teclado.</p>
        <p className="tabular-nums">850 kg · 20.000 kg · 12,5 kg</p>
      </section>

      <section className="flex flex-wrap gap-3">
        <Button>Entender</Button>
        <Button variant="confirmar">Guardar entrega</Button>
        <Button variant="secundario">Cambiar</Button>
        <Button variant="enlace">Llenar a mano</Button>
        <Button variant="confirmar" ocupado>
          Guardar entrega
        </Button>
      </section>

      <section>
        <span className="inline-flex items-center gap-1 rounded-full bg-carton px-3 py-1 text-ayuda font-semibold">
          <CircleAlert className="size-4" aria-hidden="true" />
          Por verificar
        </span>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {colores.map(([nombre, clase]) => (
          <div key={nombre} className="flex flex-col gap-1">
            <div className={`h-12 rounded-control border border-borde ${clase}`} />
            <span className="text-ayuda">{nombre}</span>
          </div>
        ))}
      </section>
    </main>
  );
}

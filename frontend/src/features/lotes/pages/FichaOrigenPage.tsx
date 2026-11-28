import { Link, useParams } from 'react-router';
import { Logo } from '@/components/Logo';

// Ficha que abre el QR: sin navegación, para personal de bodega
export function FichaOrigenPage() {
  const { id } = useParams();
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-4 py-6">
      <Logo />
      <section className="flex flex-col gap-2">
        <h1 className="text-titulo font-bold">Origen del lote</h1>
        <p className="text-tinta-suave">Aquí vas a ver de dónde viene la uva y su recorrido.</p>
        <Link to={`/lotes/${id}`} className="min-h-12 py-3 font-semibold text-tannat underline">
          Ver saldos y mover
        </Link>
      </section>
    </main>
  );
}

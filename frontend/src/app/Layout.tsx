import { Grape, Tags, type LucideIcon } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router';
import { Logo } from '@/components/Logo';
import { cn } from '@/shared/utils';

const secciones: { a: string; texto: string; Icono: LucideIcon; exacta?: boolean }[] = [
  { a: '/', texto: 'Recibir', Icono: Grape, exacta: true },
  { a: '/lotes', texto: 'Lotes', Icono: Tags },
];

// La sección activa se marca con fondo, negrita y aria-current, no solo con color
function Enlaces({ className, enlace }: { className?: string; enlace: string }) {
  return (
    <ul className={className}>
      {secciones.map(({ a, texto, Icono, exacta }) => (
        <li key={a} className="flex-1">
          <NavLink
            to={a}
            end={exacta}
            className={({ isActive }) =>
              cn(
                'flex min-h-12 items-center justify-center gap-2 rounded-control px-4 text-tinta-suave hover:text-tannat',
                isActive && 'bg-tannat-tenue font-bold text-tannat',
                enlace,
              )
            }
          >
            <Icono className="size-6" aria-hidden="true" />
            {texto}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

export function Layout() {
  return (
    <div className="min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
      <header className="border-b border-borde/30 bg-superficie">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2">
          <Link to="/" aria-label="grapy, ir a Recibir" className="rounded-control py-2">
            <Logo />
          </Link>
          <nav aria-label="Principal" className="hidden md:block">
            <Enlaces className="flex gap-2" enlace="flex-row" />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>

      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 border-t border-borde/30 bg-superficie px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-2px_12px_rgb(30_20_36/0.08)] md:hidden"
      >
        <Enlaces className="flex gap-2" enlace="flex-col gap-0.5 py-1 text-ayuda" />
      </nav>
    </div>
  );
}

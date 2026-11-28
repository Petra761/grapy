import { createBrowserRouter, Link, RouterProvider } from 'react-router';
import { DetallePage, FichaOrigenPage, ListaPage } from '@/features/lotes';
import { RecepcionPage } from '@/features/recepcion';
import { Layout } from './Layout';

function NoEncontrada() {
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-titulo font-bold">Página no encontrada</h1>
      <p className="text-tinta-suave">La dirección no existe.</p>
      <Link to="/" className="min-h-12 py-3 font-semibold text-tannat underline">
        Ir a Recibir
      </Link>
    </section>
  );
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <RecepcionPage /> },
      { path: '/lotes', element: <ListaPage /> },
      { path: '/lotes/:id', element: <DetallePage /> },
      { path: '*', element: <NoEncontrada /> },
    ],
  },
  // La ficha del QR va fuera del marco: no muestra navegación
  { path: '/origen/:id', element: <FichaOrigenPage /> },
]);

export function Rutas() {
  return <RouterProvider router={router} />;
}

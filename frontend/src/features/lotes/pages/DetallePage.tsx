import { useParams } from 'react-router';

export function DetallePage() {
  const { id } = useParams();
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-titulo font-bold">Lote</h1>
      <p className="text-tinta-suave">Aquí vas a ver la etiqueta, los saldos y mover la uva.</p>
      <p className="text-ayuda text-tinta-suave">Id: {id}</p>
    </section>
  );
}

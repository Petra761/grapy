import { useState } from 'react';
import { Link } from 'react-router';
import { EstadoDeCarga } from '@/components/EstadoDeCarga';
import { Input } from '@/components/ui/input';
import { formatearFecha, formatearKg } from '@/shared/formato';
import { useCarga } from '@/shared/useCarga';
import { listarLotes } from '../api/lotes';
import { buscarLotes } from '../buscador';

export function ListaPage() {
  const [busqueda, setBusqueda] = useState('');
  const { datos, error, reintentar } = useCarga('lotes', listarLotes);
  const resultados = buscarLotes(datos ?? [], busqueda);

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h1 className="text-titulo font-bold">Lotes</h1>
        <p className="text-tinta-suave">Entregas recibidas y su origen.</p>
      </div>

      {datos === undefined && <EstadoDeCarga error={error} alReintentar={reintentar} />}

      {datos !== undefined && (
        <>
          <Input
            type="search"
            aria-label="Buscar lotes"
            placeholder="Buscar por código, productor o variedad"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
          />

          {datos.length === 0 ? (
            <div className="rounded-panel border border-borde/60 bg-superficie p-5">
              <p className="font-semibold">Todavía no hay lotes.</p>
              <Link
                className="mt-2 inline-flex min-h-12 items-center font-semibold text-tannat"
                to="/"
              >
                Recibe la primera entrega
              </Link>
            </div>
          ) : resultados.length === 0 ? (
            <div className="rounded-panel border border-borde/60 bg-superficie p-5">
              <p className="font-semibold">No encontramos lotes con esa búsqueda.</p>
              <button
                type="button"
                className="min-h-12 font-semibold text-tannat"
                onClick={() => setBusqueda('')}
              >
                Limpiar búsqueda
              </button>
            </div>
          ) : (
            <>
              <ul className="grid gap-3 md:hidden" aria-label="Lista de lotes">
                {resultados.map((lote) => (
                  <li key={lote.id}>
                    <Link
                      to={`/lotes/${lote.id}`}
                      className="grid min-h-24 gap-1 rounded-panel border border-borde/60 bg-superficie p-4"
                    >
                      <span className="font-bold text-tannat">{lote.codigo}</span>
                      <span>{lote.variedad}</span>
                      <span className="text-tinta-suave">{lote.productor}</span>
                      <span className="text-fila tabular-nums">{formatearKg(lote.pesoKg)}</span>
                      <span className="text-ayuda text-tinta-suave">
                        {formatearFecha(lote.fechaRecepcion)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div
                className="hidden overflow-x-auto rounded-panel border border-borde/60 md:block"
                role="region"
                aria-label="Tabla de lotes"
                tabIndex={0}
              >
                <table className="w-full border-collapse text-left">
                  <caption className="sr-only">Lotes recibidos</caption>
                  <thead>
                    <tr className="bg-superficie text-ayuda text-tinta-suave">
                      <th scope="col" className="px-4 py-3">
                        Código
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Variedad
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Productor
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Peso
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Fecha
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultados.map((lote) => (
                      <tr key={lote.id} className="border-t border-borde/40">
                        <th scope="row" className="px-4 py-3">
                          <Link className="min-h-12 font-bold text-tannat" to={`/lotes/${lote.id}`}>
                            {lote.codigo}
                          </Link>
                        </th>
                        <td className="px-4 py-3">{lote.variedad}</td>
                        <td className="px-4 py-3">{lote.productor}</td>
                        <td className="px-4 py-3 tabular-nums">{formatearKg(lote.pesoKg)}</td>
                        <td className="px-4 py-3 text-tinta-suave">
                          {formatearFecha(lote.fechaRecepcion)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}

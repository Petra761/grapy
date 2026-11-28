import { useState } from 'react';
import { Link } from 'react-router';
import { Campo } from '../../../components/Campos';
import { EstadoDeCarga } from '../../../components/EstadoDeCarga';
import { formatearFecha, formatearKg } from '../../../shared/formato';
import { useCarga } from '../../../shared/useCarga';
import { listarLotes } from '../api/lotes';
import '../lotes.css';

const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export function ListaPage() {
  const { datos: lotes, error, reintentar } = useCarga('lotes', listarLotes);
  const [busqueda, setBusqueda] = useState('');

  const buscado = normalizar(busqueda.trim());
  const visibles = lotes?.filter((l) =>
    normalizar(`${l.codigo} ${l.productor} ${l.variedad}`).includes(buscado),
  );

  return (
    <div className="pila">
      <h1>Lotes</h1>
      {!lotes && <EstadoDeCarga error={error} alReintentar={reintentar} />}
      {lotes?.length === 0 && (
        <>
          <p>Todavía no hay lotes. Recibe la primera entrega.</p>
          <Link className="boton boton--principal" to="/">
            Recibir entrega
          </Link>
        </>
      )}
      {lotes && lotes.length > 0 && (
        <>
          <search>
            <Campo
              etiqueta="Buscar por código, productor o variedad"
              type="search"
              autoComplete="off"
              spellCheck={false}
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </search>
          {visibles?.length === 0 && <p role="status">Ningún lote coincide con tu búsqueda.</p>}
          <ul className="lista">
            {visibles?.map((lote) => (
              <li key={lote.id}>
                <Link className="fila-lote tarjeta" to={`/lotes/${lote.id}`}>
                  <span className="fila-lote__codigo">{lote.codigo}</span>
                  <span className="cifra">{formatearKg(lote.pesoKg)}</span>
                  <span className="fila-lote__detalle">
                    {lote.variedad}, {lote.productor}
                  </span>
                  <span className="fila-lote__detalle texto-suave">
                    {formatearFecha(lote.fechaRecepcion)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

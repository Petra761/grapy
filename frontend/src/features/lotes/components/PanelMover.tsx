import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Aviso } from '../../../components/Aviso';
import { Boton } from '../../../components/Boton';
import { Campo, Selector } from '../../../components/Campos';
import { EstadoDeCarga } from '../../../components/EstadoDeCarga';
import { obtenerCatalogos } from '../../../shared/catalogos';
import { formatearKg, leerKg } from '../../../shared/formato';
import { ErrorApi, mensajeDeError } from '../../../shared/http';
import { useCarga } from '../../../shared/useCarga';
import { moverUva, obtenerLote } from '../api/lotes';
import type { LoteDetalle, Saldo } from '../types';

interface Props {
  loteId: string;
  origen: Saldo;
  saldos: Saldo[];
  alActualizar(lote: LoteDetalle): void;
  alTerminar(): void;
  alCerrar(): void;
}

export function PanelMover(props: Props) {
  const { loteId, origen, saldos, alActualizar, alTerminar, alCerrar } = props;
  const dialogo = useRef<HTMLDialogElement>(null);
  const catalogos = useCarga('catalogos', obtenerCatalogos);
  const [destinoId, setDestinoId] = useState('');
  const [kg, setKg] = useState('');
  const [intento, setIntento] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    const elemento = dialogo.current;
    if (elemento && !elemento.open) elemento.showModal();
  }, []);

  const destinos = catalogos.datos?.destinos.filter((d) => d.id !== origen.destinoId) ?? [];
  const destino = destinos.find((d) => d.id === destinoId);
  const cantidad = leerKg(kg);
  const supera = cantidad !== null && cantidad > origen.kg;

  const errorDestino = intento && !destino ? 'Elige a dónde va la uva.' : undefined;
  let errorKg: string | undefined;
  if (supera) errorKg = `En ${origen.destino} solo hay ${formatearKg(origen.kg)}.`;
  else if (intento && cantidad === null) errorKg = 'Escribe cuántos kg vas a mover.';

  const actualEnDestino = saldos.find((s) => s.destinoId === destinoId)?.kg ?? 0;

  async function confirmar(evento: FormEvent) {
    evento.preventDefault();
    setIntento(true);
    setError(undefined);
    if (!destino || cantidad === null || supera) return;
    setGuardando(true);
    try {
      alActualizar(await moverUva(loteId, { origenId: origen.destinoId, destinoId, kg: cantidad }));
      alTerminar();
    } catch (e) {
      setError(mensajeDeError(e));
      // El saldo cambió en otro lado: se muestran los saldos actuales
      if (e instanceof ErrorApi && e.estado === 409) {
        await obtenerLote(loteId).then(alActualizar, () => undefined);
      }
      setGuardando(false);
    }
  }

  return (
    <dialog ref={dialogo} className="panel" aria-labelledby="titulo-mover" onClose={alCerrar}>
      <form className="pila" onSubmit={confirmar} noValidate>
        <h2 id="titulo-mover">Mover desde {origen.destino}</h2>
        <p className="texto-suave">Disponible: {formatearKg(origen.kg)}</p>
        {catalogos.datos ? (
          <>
            <Selector
              etiqueta="Destino"
              required
              opciones={destinos.map((d) => ({ valor: d.id, texto: d.nombre }))}
              value={destinoId}
              error={errorDestino}
              onChange={(e) => {
                setError(undefined);
                setDestinoId(e.target.value);
              }}
            />
            <Campo
              etiqueta="Kilos a mover"
              required
              inputMode="decimal"
              autoComplete="off"
              value={kg}
              error={errorKg}
              onChange={(e) => {
                setError(undefined);
                setKg(e.target.value);
              }}
            />
          </>
        ) : (
          <EstadoDeCarga error={catalogos.error} alReintentar={catalogos.reintentar} />
        )}
        {destino && cantidad !== null && !supera && (
          <div className="vista-previa" aria-live="polite">
            <p className="vista-previa__titulo">Así quedarán los saldos</p>
            <p>
              {origen.destino}: {formatearKg(origen.kg)} → {formatearKg(origen.kg - cantidad)}
            </p>
            <p>
              {destino.nombre}: {formatearKg(actualEnDestino)} →{' '}
              {formatearKg(actualEnDestino + cantidad)}
            </p>
          </div>
        )}
        {error && <Aviso tipo="error">{error}</Aviso>}
        <Boton type="submit" variante="confirmar" ocupado={guardando} disabled={!catalogos.datos}>
          {guardando ? 'Moviendo…' : 'Confirmar traslado'}
        </Boton>
        <Boton variante="secundario" onClick={() => dialogo.current?.close()}>
          Cancelar
        </Boton>
      </form>
    </dialog>
  );
}

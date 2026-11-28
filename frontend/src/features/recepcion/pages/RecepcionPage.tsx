import { EstadoDeCarga } from '@/components/EstadoDeCarga';
import { useCarga } from '@/shared/useCarga';
import { obtenerCatalogos } from '../api/recepcion';
import { RevisionEntrega } from '../components/RevisionEntrega';

export function RecepcionPage() {
  const { datos, error, reintentar } = useCarga('catalogos', obtenerCatalogos);
  const sinListas =
    datos &&
    [datos.productores, datos.variedades, datos.destinos, datos.zonas].some((l) => !l.length);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-titulo font-bold">¿Qué llegó, cumpa?</h1>
      {!datos ? (
        <EstadoDeCarga error={error} alReintentar={reintentar} />
      ) : sinListas ? (
        <p className="rounded-panel bg-superficie p-4">
          Faltan productores, variedades, destinos o zonas en el sistema. Pide que los carguen para
          registrar entregas.
        </p>
      ) : (
        <RevisionEntrega catalogos={datos} />
      )}
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Aviso } from '../../../components/Aviso';
import { EstadoDeCarga } from '../../../components/EstadoDeCarga';
import { obtenerCatalogos } from '../../../shared/catalogos';
import type { Catalogos } from '../../../shared/catalogos';
import { mensajeDeError } from '../../../shared/http';
import { useCarga } from '../../../shared/useCarga';
import { crearLote, interpretar } from '../api/recepcion';
import { aEntrega, aplicarPropuesta, BORRADOR_VACIO, SIN_MARCAS, validar } from '../borrador';
import { AsistenteIa } from '../components/AsistenteIa';
import { FormularioEntrega } from '../components/FormularioEntrega';
import { Pestanas } from '../components/Pestanas';
import type { Pestana } from '../components/Pestanas';
import { ResumenEntrega } from '../components/ResumenEntrega';
import type { Borrador, Errores } from '../types';
import '../recepcion.css';

export function RecepcionPage() {
  const { datos, error, reintentar } = useCarga('catalogos', obtenerCatalogos);

  if (!datos) {
    return (
      <>
        <h1>¿Qué llegó, cumpa?</h1>
        <EstadoDeCarga error={error} alReintentar={reintentar} />
      </>
    );
  }
  return <Recepcion catalogos={datos} />;
}

function Recepcion({ catalogos }: { catalogos: Catalogos }) {
  const navegar = useNavigate();
  const [pestana, setPestana] = useState<Pestana>('asistente');
  const [paso, setPaso] = useState<'datos' | 'resumen'>('datos');
  const [texto, setTexto] = useState('');
  const [borrador, setBorrador] = useState(BORRADOR_VACIO);
  const [marcas, setMarcas] = useState(SIN_MARCAS);
  const [errores, setErrores] = useState<Errores>({});
  const [asistente, setAsistente] = useState<'inicial' | 'entendiendo' | 'listo' | 'caido'>(
    'inicial',
  );
  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string>();

  async function entender() {
    setAsistente('entendiendo');
    try {
      const propuesta = await interpretar(texto.trim());
      const resultado = aplicarPropuesta(borrador, propuesta, catalogos);
      setBorrador(resultado.borrador);
      setMarcas(resultado.marcas);
      setErrores({});
      setAsistente('listo');
    } catch {
      // Sea cual sea el fallo, la salida es la misma: llenar a mano
      setAsistente('caido');
    }
  }

  function cambiar(campo: keyof Borrador, valor: string) {
    setBorrador((b) => ({ ...b, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
    // Al editar un campo, la persona ya lo revisó
    setMarcas((m) => ({ ...m, porVerificar: m.porVerificar.filter((c) => c !== campo) }));
  }

  function revisar() {
    const encontrados = validar(borrador);
    setErrores(encontrados);
    const primero = Object.keys(encontrados)[0];
    if (primero) {
      // El foco va al primer campo con error, en el orden del formulario
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    setErrorGuardado(undefined);
    setPaso('resumen');
  }

  async function guardar() {
    setGuardando(true);
    setErrorGuardado(undefined);
    try {
      const lote = await crearLote(aEntrega(borrador, marcas.registroIaId));
      navegar(`/lotes/${lote.id}`, { state: { recienGuardado: true } });
    } catch (e) {
      setErrorGuardado(mensajeDeError(e));
      setGuardando(false);
    }
  }

  if (paso === 'resumen') {
    return (
      <ResumenEntrega
        catalogos={catalogos}
        borrador={borrador}
        marcas={marcas}
        guardando={guardando}
        error={errorGuardado}
        alCorregir={() => setPaso('datos')}
        alGuardar={guardar}
      />
    );
  }

  const conAsistente = pestana === 'asistente';
  const mostrarFormulario = !conAsistente || asistente === 'listo' || asistente === 'caido';

  return (
    <div className="pila">
      <h1>¿Qué llegó, cumpa?</h1>
      <Pestanas activa={pestana} alCambiar={setPestana} />
      <div
        id="panel-recepcion"
        role="tabpanel"
        aria-labelledby={`pestana-${pestana}`}
        className="pila"
      >
        {conAsistente && (
          <AsistenteIa
            texto={texto}
            alCambiarTexto={setTexto}
            ocupado={asistente === 'entendiendo'}
            alEntender={entender}
          />
        )}
        {conAsistente && asistente === 'caido' && (
          <Aviso tipo="error">El asistente no está disponible. Llena los datos a mano.</Aviso>
        )}
        {conAsistente && asistente === 'listo' && (
          <Aviso>Revisa los datos que propuso el asistente antes de continuar.</Aviso>
        )}
        {mostrarFormulario && marcas.ambiguedades.length > 0 && (
          <Aviso tipo="verificar">
            <ul>
              {marcas.ambiguedades.map((frase) => (
                <li key={frase}>{frase}</li>
              ))}
            </ul>
          </Aviso>
        )}
        {mostrarFormulario && (
          <fieldset className="sin-marco" disabled={asistente === 'entendiendo'}>
            <legend className="solo-lectores">Datos de la entrega</legend>
            <FormularioEntrega
              catalogos={catalogos}
              borrador={borrador}
              marcas={marcas}
              errores={errores}
              alCambiar={cambiar}
              alEnviar={revisar}
            />
          </fieldset>
        )}
      </div>
    </div>
  );
}

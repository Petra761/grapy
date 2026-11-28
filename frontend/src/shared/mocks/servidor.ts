// Servidor simulado según el contrato de docs/arquitectura/base-de-datos.md
// Para forzar errores: escribe "falla" en el asistente (503) o mueve 13,13 kg (409).
import { catalogos } from './datos';
import { interpretarSimulado } from './interpretar';

interface Movimiento {
  origen: string | null;
  destino: string;
  kg: number;
  fecha: string;
}

interface Lote {
  id: string;
  codigo: string;
  productor: string;
  variedad: string;
  pesoKg: number;
  fechaRecepcion: string;
  zona: string;
  vinedo: string | null;
  observaciones: string | null;
  origenRegistro: 'Manual' | 'IA';
  movimientos: Movimiento[];
}

const CLAVE = 'grapy-mock-lotes';
let memoria: Lote[] = [];

function leer(): Lote[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? '[]') as Lote[];
  } catch {
    return memoria;
  }
}

function guardar(lotes: Lote[]) {
  memoria = lotes;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lotes));
  } catch {
    // Sin almacenamiento, los datos duran hasta recargar
  }
}

const nombreDe = (opciones: { id: string; nombre: string }[], id: unknown) =>
  opciones.find((o) => o.id === id)?.nombre;

function saldos(lote: Lote) {
  return catalogos.destinos
    .map((d) => {
      const kg = lote.movimientos.reduce(
        (suma, m) =>
          suma + (m.destino === d.nombre ? m.kg : 0) - (m.origen === d.nombre ? m.kg : 0),
        0,
      );
      return { destinoId: d.id, destino: d.nombre, kg: Math.round(kg * 100) / 100 };
    })
    .filter((s) => s.kg > 0);
}

const detalle = (lote: Lote) => ({ ...lote, saldos: saldos(lote) });

const responder = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { 'Content-Type': 'application/json' },
  });

const problema = (estado: number, detail: string) => responder(estado, { status: estado, detail });

function crearLote(lotes: Lote[], cuerpo: Record<string, unknown>): Response {
  const productor = nombreDe(catalogos.productores, cuerpo.productorId);
  const variedad = nombreDe(catalogos.variedades, cuerpo.variedadId);
  const destino = nombreDe(catalogos.destinos, cuerpo.destinoId);
  const pesoKg = Number(cuerpo.pesoKg);
  if (!productor || !variedad || !destino || !(pesoKg > 0)) {
    return problema(400, 'Hay datos no válidos.');
  }
  const ahora = new Date();
  const lote: Lote = {
    id: `mock-${ahora.getTime()}`,
    codigo: `L-${ahora.getFullYear()}-${String(lotes.length + 1).padStart(4, '0')}`,
    productor,
    variedad,
    pesoKg,
    fechaRecepcion: ahora.toISOString(),
    zona: String(cuerpo.zona),
    vinedo: (cuerpo.vinedo as string | null) ?? null,
    observaciones: (cuerpo.observaciones as string | null) ?? null,
    origenRegistro: cuerpo.registroIaId ? 'IA' : 'Manual',
    movimientos: [{ origen: null, destino, kg: pesoKg, fecha: ahora.toISOString() }],
  };
  guardar([...lotes, lote]);
  return responder(201, detalle(lote));
}

function mover(lotes: Lote[], lote: Lote, cuerpo: Record<string, unknown>): Response {
  const kg = Number(cuerpo.kg);
  const origen = saldos(lote).find((s) => s.destinoId === cuerpo.origenId);
  const destino = nombreDe(catalogos.destinos, cuerpo.destinoId);
  if (!destino || !(kg > 0) || cuerpo.origenId === cuerpo.destinoId) {
    return problema(400, 'Hay datos no válidos.');
  }
  if (!origen || kg > origen.kg || kg === 13.13) {
    return problema(409, 'El saldo del origen no alcanza. Revisa los saldos actuales.');
  }
  lote.movimientos.push({ origen: origen.destino, destino, kg, fecha: new Date().toISOString() });
  guardar(lotes);
  return responder(201, detalle(lote));
}

function atender(metodo: string, ruta: string, cuerpo: Record<string, unknown>): Response {
  const lotes = leer();

  if (ruta === '/api/catalogos') return responder(200, catalogos);

  if (ruta === '/api/ia/interpretar') {
    const texto = String(cuerpo.texto ?? '');
    if (/falla/i.test(texto)) return problema(503, 'El asistente no está disponible.');
    return responder(200, interpretarSimulado(texto));
  }

  if (ruta === '/api/lotes') {
    if (metodo === 'POST') return crearLote(lotes, cuerpo);
    const resumen = [...lotes]
      .reverse()
      .map(({ id, codigo, productor, variedad, pesoKg, fechaRecepcion }) => ({
        id,
        codigo,
        productor,
        variedad,
        pesoKg,
        fechaRecepcion,
      }));
    return responder(200, resumen);
  }

  const [, publico, id, esMovimiento] =
    /^\/api\/(publico\/)?lotes\/([^/]+)(\/movimientos)?$/.exec(ruta) ?? [];
  const lote = lotes.find((l) => l.id === id);
  if (!lote) return problema(404, 'No encontramos ese lote.');

  if (publico) {
    const { codigo, productor, vinedo, zona, variedad, fechaRecepcion, movimientos } = lote;
    const recorrido = movimientos.map(({ origen, destino, fecha }) => ({ origen, destino, fecha }));
    return responder(200, {
      codigo,
      productor,
      vinedo,
      zona,
      variedad,
      fechaRecepcion,
      recorrido,
    });
  }

  return esMovimiento ? mover(lotes, lote, cuerpo) : responder(200, detalle(lote));
}

export async function fetchSimulado(ruta: string, opciones?: RequestInit): Promise<Response> {
  const espera = ruta === '/api/ia/interpretar' ? 1500 : 350;
  await new Promise((resolver) => setTimeout(resolver, espera));
  const cuerpo = typeof opciones?.body === 'string' ? JSON.parse(opciones.body) : {};
  return atender(opciones?.method ?? 'GET', ruta, cuerpo);
}

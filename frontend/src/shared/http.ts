const USAR_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

export class ErrorApi extends Error {
  constructor(
    mensaje: string,
    readonly estado: number,
  ) {
    super(mensaje);
  }
}

const SIN_CONEXION = 'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.';

async function enviar(ruta: string, opciones?: RequestInit): Promise<Response> {
  if (USAR_MOCKS) {
    const { fetchSimulado } = await import('./mocks/servidor');
    return fetchSimulado(ruta, opciones);
  }
  try {
    return await fetch(ruta, opciones);
  } catch {
    throw new ErrorApi(SIN_CONEXION, 0);
  }
}

async function pedir<T>(ruta: string, opciones?: RequestInit): Promise<T> {
  const respuesta = await enviar(ruta, opciones);
  const cuerpo = await respuesta.json().catch(() => null);
  if (!respuesta.ok || cuerpo === null) {
    // ProblemDetails: el mensaje en español viene en detail o title
    const mensaje = cuerpo?.detail ?? cuerpo?.title ?? 'El servidor no respondió como se esperaba.';
    throw new ErrorApi(mensaje, respuesta.status);
  }
  return cuerpo as T;
}

export function obtener<T>(ruta: string): Promise<T> {
  return pedir<T>(ruta);
}

export function publicar<T>(ruta: string, cuerpo: unknown): Promise<T> {
  return pedir<T>(ruta, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  });
}

export function mensajeDeError(error: unknown): string {
  return error instanceof ErrorApi ? error.message : 'Algo falló. Intenta de nuevo.';
}

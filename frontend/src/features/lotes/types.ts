export interface LoteResumen {
  id: string;
  codigo: string;
  productor: string;
  variedad: string;
  pesoKg: number;
  fechaRecepcion: string;
}

export interface Saldo {
  destinoId: string;
  destino: string;
  kg: number;
}

export interface Paso {
  origen: string | null;
  destino: string;
  fecha: string;
  kg?: number;
}

export interface LoteDetalle extends LoteResumen {
  zona: string;
  vinedo: string | null;
  observaciones: string | null;
  origenRegistro: 'Manual' | 'IA';
  saldos: Saldo[];
  movimientos: (Paso & { kg: number })[];
}

export interface LotePublico {
  codigo: string;
  productor: string;
  vinedo: string | null;
  zona: string;
  variedad: string;
  fechaRecepcion: string;
  recorrido: Paso[];
}

export interface Traslado {
  origenId: string;
  destinoId: string;
  kg: number;
}

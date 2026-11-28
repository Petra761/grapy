import { publicar } from '../../../shared/http';
import type { NuevaEntrega, Propuesta } from '../types';

export function interpretar(texto: string): Promise<Propuesta> {
  return publicar<Propuesta>('/api/ia/interpretar', { texto });
}

export function crearLote(entrega: NuevaEntrega): Promise<{ id: string }> {
  return publicar<{ id: string }>('/api/lotes', entrega);
}

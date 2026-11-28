import { obtener, publicar } from '../../../shared/http';
import type { LoteDetalle, LotePublico, LoteResumen, Traslado } from '../types';

const ruta = (id: string) => encodeURIComponent(id);

export const listarLotes = () => obtener<LoteResumen[]>('/api/lotes');

export const obtenerLote = (id: string) => obtener<LoteDetalle>(`/api/lotes/${ruta(id)}`);

export const obtenerFichaPublica = (id: string) =>
  obtener<LotePublico>(`/api/publico/lotes/${ruta(id)}`);

export const moverUva = (id: string, traslado: Traslado) =>
  publicar<LoteDetalle>(`/api/lotes/${ruta(id)}/movimientos`, traslado);

import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { DetallePage, FichaOrigenPage, ListaPage } from '../features/lotes';
import { RecepcionPage } from '../features/recepcion';
import { Layout } from './Layout';

export function Rutas() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<RecepcionPage />} />
          <Route path="/lotes" element={<ListaPage />} />
          <Route path="/lotes/:id" element={<DetallePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
        <Route element={<Layout conNavegacion={false} />}>
          <Route path="/origen/:id" element={<FichaOrigenPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

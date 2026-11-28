import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Rutas } from './app/Rutas';
import './app/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Rutas />
  </StrictMode>,
);

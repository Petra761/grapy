import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MuestraTema } from './app/MuestraTema';
import './app/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MuestraTema />
  </StrictMode>,
);

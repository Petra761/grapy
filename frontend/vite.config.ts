import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    // Sin mocks, las llamadas van a la API local (ver backend/Properties/launchSettings.json)
    proxy: { '/api': 'http://localhost:5080' },
  },
});

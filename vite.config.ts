import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.jpg'],
      manifest: {
        name: 'FitMais - Gestão de Salão de Musculação',
        short_name: 'FitMais',
        description: 'Gestão operacional em tempo real para recepção e treinadores',
        theme_color: '#292929',
        background_color: '#292929',
        display: 'standalone',
        orientation: 'any',
        icons: [
          {
            src: '/logo.jpg',
            sizes: '150x150',
            type: 'image/jpeg',
          },
        ],
      },
    }),
  ],
});

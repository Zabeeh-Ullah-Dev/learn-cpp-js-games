import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = __dirname;
const outDir = path.resolve(__dirname, '../dist');

export default defineConfig({
  root: rootDir,
  publicDir: path.resolve(rootDir, 'public'),
  // Only expose explicitly public VITE_* variables (never backend secrets)
  envPrefix: 'VITE_',
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  build: {
    outDir,
    emptyOutDir: true,
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'lucide-react',
      'three',
      '@react-three/fiber',
      '@react-three/drei',
      'react-router-dom',
      'zustand',
      'framer-motion',
      'recharts',
    ],
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true,
    hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
  },
});

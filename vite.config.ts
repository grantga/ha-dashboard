import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

import dotenv from 'dotenv';
dotenv.config();

// Default: served from a Pi at the root path (e.g. http://gus-pi:8080/).
// For the legacy Home Assistant /local deployment, build with
// VITE_BASE=/local/ha-dashboard/ (folder name of your choosing).
const base = process.env.VITE_BASE || '/';

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react()],
  // Copy service worker to dist
  publicDir: 'public',
});

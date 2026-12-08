import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' -> funktioniert auf GitHub Pages unabhängig vom Repo-Namen
export default defineConfig({
  plugins: [react()],
  base: './',
});

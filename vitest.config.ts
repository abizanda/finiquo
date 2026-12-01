import { defineConfig } from 'vitest/config';

// Solo se prueba el motor de cálculo y los diccionarios; la interfaz se revisa con capturas.
export default defineConfig({
  test: { include: ['src/**/*.test.ts'] },
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
});

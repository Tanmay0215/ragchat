import { defineConfig } from 'vite';
import path from 'path';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [
    dts({
      insertTypesEntry: true,
      tsconfigPath: './tsconfig.json',
      outDir: './dist',
    }),
  ],
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      name: 'RagChat',
      fileName: (format) => {
        if (format === 'es') return 'index.js';
        if (format === 'cjs') return 'index.cjs';
        return 'sdk.js';
      },
      formats: ['es', 'cjs', 'iife'],
    },
    rollupOptions: {
      output: {
        exports: 'named',
        // Provide global variable names to use in the IIFE build
        globals: {
          // No external dependencies to map
        },
      },
    },
    sourcemap: true,
    emptyOutDir: true,
  },
});

import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import fs from 'fs';
import path from 'path';

export default defineConfig({
  plugins: [
    preact(),
    {
      name: 'serve-widget-in-dev',
      configureServer(server) {
        // Middleware must run early, before Vite's default HTML handler
        server.middlewares.use((req, res, next) => {
          // Handle widget.js requests
          if (req.url && (req.url === '/widget.js' || req.url.startsWith('/widget.js'))) {
            const builtPath = path.join(process.cwd(), 'dist', 'widget.js');
            if (fs.existsSync(builtPath)) {
              // Serve the built file
              const content = fs.readFileSync(builtPath, 'utf-8');
              res.setHeader('Content-Type', 'application/javascript');
              res.setHeader('Cache-Control', 'no-cache');
              res.setHeader('Access-Control-Allow-Origin', '*');
              res.end(content);
              return;
            } else {
              // If no built file, return 404 or try to serve source
              res.statusCode = 404;
              res.end('Widget not built. Run: npm run build');
              return;
            }
          }
          next();
        });
      },
    },
  ],
  build: {
    lib: {
      entry: 'src/main.tsx',
      name: 'RagChatWidget',
      fileName: () => 'widget.js',
      formats: ['iife'],
    },
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        // Ensure the output file is named widget.js
        entryFileNames: 'widget.js',
      },
    },
  },
  define: {
    'process.env': {}
  },
});

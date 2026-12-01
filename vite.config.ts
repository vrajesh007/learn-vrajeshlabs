import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { handleAuthDemo, handleCorsDemo } from './src/lib/apiHandlers';

function demoApiMiddleware(): Plugin {
  return {
    name: 'learn-vrajeshlabs-demo-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url ?? '/';
        if (!rawUrl.startsWith('/api/auth-demo') && !rawUrl.startsWith('/api/cors-demo')) {
          next();
          return;
        }

        const host = req.headers.host ?? 'localhost:5173';
        const fullUrl = `http://${host}${rawUrl}`;

        if (rawUrl.startsWith('/api/auth-demo')) {
          const result = handleAuthDemo({
            method: req.method ?? 'GET',
            url: fullUrl,
            cookieHeader: typeof req.headers.cookie === 'string' ? req.headers.cookie : null,
            isHttps: false,
          });
          res.statusCode = result.status;
          for (const [k, v] of Object.entries(result.headers)) {
            res.setHeader(k, v);
          }
          res.end(JSON.stringify(result.body));
          return;
        }

        const result = handleCorsDemo({
          method: req.method ?? 'GET',
          url: fullUrl,
          origin: typeof req.headers.origin === 'string' ? req.headers.origin : null,
        });
        res.statusCode = result.status;
        for (const [k, v] of Object.entries(result.headers)) {
          res.setHeader(k, v);
        }
        res.end(result.status === 204 ? undefined : JSON.stringify(result.body));
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), demoApiMiddleware()],
  server: {
    host: true,
    port: 5173,
  },
});

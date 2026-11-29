import path from 'node:path';
import express from 'express';
import { SERVER_CONFIG } from './config/env.js';
import { closeAccountStorage, initAccountStorage } from './db/accountRepository.js';
import { errorHandler } from './middleware/errorMiddleware.js';
import { securityHeaders } from './middleware/securityHeaders.js';
import { apiRouter } from './routes/index.js';

async function startServer() {
  const storageMode = await initAccountStorage();
  const app = express();

  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(express.json({ limit: '512kb' }));

  // Mount modular MERN Express REST API
  app.use('/api', apiRouter);

  // Mount Vite middleware in dev, or serve compiled frontend bundle in production
  if (!SERVER_CONFIG.isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      configFile: path.resolve(SERVER_CONFIG.frontendDir, 'vite.config.js'),
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(SERVER_CONFIG.distDir));
    // Express 5–safe SPA history fallback (avoids invalid bare '*' wildcard)
    app.use((req, res, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api/')) {
        res.sendFile(path.join(SERVER_CONFIG.distDir, 'index.html'));
        return;
      }
      next();
    });
  }

  app.use(errorHandler);

  const server = app.listen(SERVER_CONFIG.port, '0.0.0.0', () => {
    console.log(
      `CodeVerse MERN JS server listening on http://0.0.0.0:${SERVER_CONFIG.port} (storage: ${storageMode})`
    );
  });

  server.on('error', async (err) => {
    if (err && err.code === 'EADDRINUSE') {
      console.error(
        `Port ${SERVER_CONFIG.port} is already in use. Stop the existing process or set a different PORT in .env.`
      );
    } else {
      console.error('Server error:', err);
    }
    await closeAccountStorage();
    process.exit(1);
  });

  const shutdown = async () => {
    server.close(async () => {
      await closeAccountStorage();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start CodeVerse MERN server:', err);
  process.exit(1);
});

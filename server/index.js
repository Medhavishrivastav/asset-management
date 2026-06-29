import express from 'express';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';
import directRoutes from './routes.js';
import { initStorage, getStorageMode } from './dataService.js';

const app = express();
const PORT = process.env.PORT || 3001;
const PHP_API = process.env.PHP_API_URL || 'http://localhost:8080';
const API_MODE = process.env.API_MODE || 'auto';

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'node-gateway',
    apiMode: API_MODE,
    storageMode: getStorageMode(),
    phpTarget: PHP_API,
  });
});

if (API_MODE === 'php') {
  app.use(
    '/api',
    createProxyMiddleware({
      target: PHP_API,
      changeOrigin: true,
      onProxyReq: (proxyReq, req) => {
        if (req.headers.authorization) {
          proxyReq.setHeader('Authorization', req.headers.authorization);
        }
      },
      onError: (_err, _req, res) => {
        if (!res.headersSent) {
          res.status(502).json({
            error: 'PHP API unavailable. Start: cd api && php -S localhost:8080 router.php',
          });
        }
      },
    })
  );
  console.log('API mode: PHP proxy');
} else {
  app.use('/api', directRoutes);
}

const start = async () => {
  await initStorage();
  app.listen(PORT, () => {
    console.log(`Node API gateway running on http://localhost:${PORT}`);
  });
};

start();

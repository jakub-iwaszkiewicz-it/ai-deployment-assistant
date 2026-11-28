import express from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { advance, confirm } from './lib/qualification.mjs';

dotenv.config();
const app = express();
app.disable('x-powered-by');
app.use('/api', express.json({ limit: '12kb' }));
app.use('/api', (_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });
// A bounded, per-process rate limit. No proxy headers are trusted.
let windowStart = Date.now();
let requests = 0;
app.use('/api', (_req, res, next) => {
  const now = Date.now();
  if (now - windowStart >= 60_000) { windowStart = now; requests = 0; }
  if (++requests > 60) { res.status(429).json({ error: 'Limit zapytań. Spróbuj później.' }); return; }
  next();
});
app.get('/api/health', (_req, res) => res.json({ mode: 'demo', delivery: 'disabled' }));
app.post('/api/chat', (req, res) => {
  const { status, ...body } = advance(req.body);
  res.status(status).json(body);
});
app.post('/api/confirm', (req, res) => {
  const { status, ...body } = confirm(req.body);
  res.status(status).json(body);
});
// Optional, explicitly enabled AI help. Only a fixed, non-personal prompt is sent.
// The provider cannot change qualification state or invoke delivery tools.
app.post('/api/advice', async (_req, res) => {
  if (process.env.ENABLE_AI_ADVICE !== 'true' || !process.env.GEMINI_API_KEY || !process.env.GEMINI_MODEL) {
    res.json({ source: 'local', text: 'Opisz powtarzalny proces, jego dane wejściowe i oczekiwany rezultat.' });
    return;
  }
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { timeout: 10000 } });
    const result = await ai.models.generateContent({ model: process.env.GEMINI_MODEL, contents: 'Podaj jedną ogólną poradę po polsku, jak przygotować opis procesu biznesowego do konsultacji AI. Bez danych osobowych i obietnic wyników.', config: { maxOutputTokens: 180 } });
    const text = result.text?.trim().slice(0, 600);
    if (!text) throw new Error('Empty provider response');
    res.json({ source: 'gemini', text });
  } catch {
    res.status(502).json({ error: 'Usługa AI jest niedostępna. Kwalifikacja nadal działa lokalnie.' });
  }
});
app.use('/api', (_req, res) => res.status(404).json({ error: 'Nieznany endpoint.' }));
app.use((err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) return next(err);
  res.status(err?.status === 413 ? 413 : 400).json({ error: 'Nieprawidłowy lub zbyt duży JSON.' });
});
async function start() {
  if (process.env.NODE_ENV !== 'production' && !process.argv[1]?.endsWith('server.cjs')) {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const dist = path.resolve('dist');
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
  app.listen(port, '127.0.0.1', () => console.log(`Demo: http://127.0.0.1:${port}`));
}
start().catch(() => { console.error('Server startup failed. Check local configuration.'); process.exitCode = 1; });

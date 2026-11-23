import http from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createPublicDemoHandler } from '../server/vercel-demo.ts';

/** Anonymous synthetic entrypoint for the demo branch; never loads .env or user storage. */
export function createAnonymousDemoServer() {
  let handler: ReturnType<typeof createPublicDemoHandler> | undefined;
  let directory: string | undefined;
  let closing: Promise<void> | undefined;
  const server = http.createServer((req, res) => {
    if (closing) { res.writeHead(503); res.end('The synthetic demo is closing.'); return; }
    try {
      if (!handler) {
        const address = server.address();
        if (!address || typeof address === 'string') throw new Error('A loopback TCP listener is required.');
        directory = mkdtempSync(join(tmpdir(), 'forma-retrace-anonymous-'));
        handler = createPublicDemoHandler({
          dataDir: join(directory, 'snapshot'),
          env: {},
          allowedOrigins: [`http://localhost:${address.port}`, `http://127.0.0.1:${address.port}`, `http://[::1]:${address.port}`],
        });
      }
      void handler(req, res);
    } catch {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ error: 'The anonymous synthetic demo could not initialize.' }));
    }
  });
  const close = () => closing ??= (async () => {
    try {
      if (server.listening) await new Promise<void>((done, reject) => server.close(error => error ? reject(error) : done()));
      await handler?.close();
    } finally {
      if (directory) rmSync(directory, { recursive: true, force: true });
    }
  })();
  return { server, close };
}

if (import.meta.main) {
  try {
    // PORT is the only inherited setting; APS credentials, APP_MODE and DATA_DIR are unused.
    const port = Number(process.env.PORT || 8080);
    if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('PORT must be an integer between 0 and 65535.');
    const app = createAnonymousDemoServer();
    app.server.once('error', () => {
      console.error('The anonymous synthetic demo could not start. Check PORT and whether another server is using it.');
      process.exitCode = 1;
      void app.close();
    });
    app.server.listen(port, '127.0.0.1', () => {
      const address = app.server.address();
      if (address && typeof address !== 'string') console.log(`Forma ReTrace · anonymous synthetic demo · http://localhost:${address.port}/ · read only · APS disabled`);
    });
    for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => {
      void app.close().then(() => process.exit(0), () => process.exit(1));
    });
  } catch (error) {
    console.error(`Anonymous demo: ${error instanceof Error ? error.message : 'Unable to start.'}`);
    process.exitCode = 1;
  }
}

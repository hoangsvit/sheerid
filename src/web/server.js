import { createApplication } from './build/application.js';
import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { AutomationError, requireValue } from '../core/errors.js';
import { WebJobs } from './jobs.js';
import { isMainModule } from '../../scripts/process.js';

export function createWebServer({ port = 8787, host = '127.0.0.1', publicOrigin,
  configFile = resolve('config/sheerid.local.json'), workflow } = {}) {
  requireValue(['127.0.0.1', '0.0.0.0'].includes(host), 'Invalid web listener host');
  let published;
  if (publicOrigin) {
    try { published = new URL(publicOrigin); } catch { throw new AutomationError('INVALID_CONFIG', 'Invalid public URL'); }
    requireValue(published.protocol === 'https:' && !published.username && !published.password
      && published.pathname === '/' && !published.search && !published.hash, 'Public origin must be an HTTPS domain');
  }
  requireValue(host !== '0.0.0.0' || published, 'Public listening requires an HTTPS public origin');
  const token = randomBytes(32).toString('hex');
  const jobs = new WebJobs({ configFile, workflow });
  let app, server;
  function authorize(request, write = false) {
    const address = server.address();
    const hosts = [`127.0.0.1:${address.port}`, `localhost:${address.port}`];
    if (published) hosts.push(published.host);
    if (!hosts.includes(request.headers.host)) throw new AutomationError('FORBIDDEN', 'Access is limited to the local workbench');
    const expectedOrigin = published && request.headers.host === published.host ? published.origin : `http://${request.headers.host}`;
    // A trusted reverse proxy may replace Host with localhost:port while
    // retaining the browser's public HTTPS Origin. Trust only our configured
    // public origin; never derive it from arbitrary forwarded headers.
    if (request.headers.origin && request.headers.origin !== expectedOrigin
      && request.headers.origin !== published?.origin) {
      throw new AutomationError('FORBIDDEN', 'Request origin does not match');
    }
    if (request.headers['sec-fetch-site'] === 'cross-site') throw new AutomationError('FORBIDDEN', 'Request origin does not match');
    if (write && request.headers['x-local-token'] !== token) {
      throw new AutomationError('FORBIDDEN', 'Session expired. Refresh the page and retry.');
    }
  }

  return {
    get server() { return server; }, jobs,
    async start() {
      try {
        await jobs.initialize();
        app = await createApplication(jobs, token, authorize);
        server = app.getHttpServer();
        server.requestTimeout = 120000;
        await app.listen(port, host);
        return published?.origin ?? `http://127.0.0.1:${server.address().port}`;
      } catch (error) {
        await this.close();
        throw error;
      }
    },
    async close() {
      await jobs.close();
      server?.closeAllConnections();
      if (app) { await app.close(); app = undefined; }
    },
  };
}

if (isMainModule(import.meta.url)) {
  const { values } = parseArgs({ options: { port: { type: 'string', default: '8787' } } });
  const port = Number(values.port);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Port must be an integer between 1024 and 65535');
  const app = createWebServer({ port, host: process.env.WORKBENCH_WEB_HOST || '127.0.0.1',
    publicOrigin: process.env.WORKBENCH_WEB_PUBLIC_ORIGIN });
  const shutdown = () => { void app.close().catch(() => { process.exitCode = 1; }); };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  app.start().then(origin => process.stdout.write(`Verification Workbench local console started: ${origin}\nPress Ctrl+C to stop the service.\n`)).catch(error => {
    process.stderr.write(error.code === 'EADDRINUSE' ? `Port ${port} is already in use. Specify another port with --port.\n`
      : error instanceof AutomationError ? `Web service failed to start: ${error.message}\n` : 'Web service failed to start.\n');
    process.exitCode = 1;
    void app.close();
  });
}

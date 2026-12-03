import 'reflect-metadata';
import { Module, NotFoundException } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { Request, Response, NextFunction } from 'express';
import { JobsController, WorkspaceController, SESSION } from './controllers.js';
import { JobsService } from './jobs.service.js';
import { applySecurityHeaders, sendError, json, sendStaticAsset } from '../http-response.js';
import { readFile } from 'node:fs/promises';

@Module({})
class WorkbenchModule {}

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
]);

export async function createApplication(jobs: JobsService, token: string, authorize: (req: Request, write: boolean) => void) {
  const app = await NestFactory.create({
    module: WorkbenchModule,
    controllers: [WorkspaceController, JobsController],
    providers: [{ provide: JobsService, useValue: jobs }, { provide: SESSION, useValue: token }],
  }, { bodyParser: false, logger: false, abortOnError: false });
  app.getHttpAdapter().getInstance().disable('x-powered-by');
  app.use(async (req: Request, res: Response, next: NextFunction) => {
    applySecurityHeaders(res);
    try {
      authorize(req, req.method !== 'GET');
      const asset = req.method === 'GET' && assets.get(req.path);
      if (asset) {
        await sendStaticAsset(res, asset[1], () => readFile(new URL('../../../frontend/dist/' + asset[0], import.meta.url)));
      } else next();
    } catch (error) { sendError(res, error); }
  });
  app.useGlobalFilters({ catch(error, host) {
    const res = host.switchToHttp().getResponse<Response>();
    if (error instanceof NotFoundException) json(res, 404, { error: { code: 'NOT_FOUND', message: 'Page or endpoint not found' } });
    else sendError(res, error);
  } });
  return app;
}

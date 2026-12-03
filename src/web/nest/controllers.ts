import { Controller, Get, Post, Delete, HttpCode, Inject, Param, Query, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AutomationError, requireValue } from '../../core/errors.js';
import { JobsService } from './jobs.service.js';

export const SESSION = Symbol('local session');

async function readJson(request: Request, limit = 64 * 1024) {
  requireValue(request.headers['content-type']?.split(';')[0] === 'application/json', 'Task requests must use JSON');
  const oversized = () => new AutomationError('BODY_TOO_LARGE', 'Request body exceeds the size limit');
  if (Number(request.headers['content-length']) > limit) throw oversized();
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > limit) throw oversized();
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new AutomationError('INVALID_CONFIG', 'Form payload is not valid JSON'); }
}

@Controller('api')
export class WorkspaceController {
  constructor(@Inject(SESSION) private readonly token: string, @Inject(JobsService) private readonly jobs: JobsService) {}

  @Get('session') session() { return { token: this.token }; }

  @Get('waiting-links') waiting() { return { links: this.jobs.waiting() }; }

  @Post('waiting-links') @HttpCode(200)
  async addWaiting(@Req() request: Request) { return { links: this.jobs.addWaiting((await readJson(request, 1024 * 1024))?.links) }; }

  @Delete('waiting-links/:id') removeWaiting(@Param('id') id: string) {
    return { links: this.jobs.removeWaiting(id) };
  }

  @Get('form-defaults') async defaults() {
    const { data } = await this.jobs.readConfig();
    const profile: Record<string,string> = {};
    for (const key of ['firstName', 'lastName']) {
      requireValue(typeof data?.[key] === 'string' && data[key].trim().length > 0 && data[key].trim().length <= 150,
        `Provide data.${key} in the configuration to fill saved details`);
      profile[key] = data[key].trim();
    }
    const date = data?.birthDate;
    const timestamp = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(date + 'T00:00:00Z') : NaN;
    requireValue(Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0,10) === date
      && timestamp < Date.now() && Number(date.slice(0,4)) >= 1900, 'Provide a valid data.birthDate in YYYY-MM-DD format to fill saved details');
    return { ...profile, birthDate: date };
  }
}

@Controller('api/jobs')
export class JobsController {
  constructor(@Inject(JobsService) private readonly jobs: JobsService) {}

  @Get() list() { return this.jobs.list(); }

  @Post() @HttpCode(202)
  async create(@Req() request: Request) { return { job: await this.jobs.start(await readJson(request)) }; }

  @Get(':id') get(@Param('id') id: string, @Query('after') cursor?: string) {
    const after = Number(cursor ?? 0);
    requireValue(Number.isSafeInteger(after) && after >= 0, 'Invalid event cursor');
    return this.jobs.get(id, after);
  }

  @Delete(':id') remove(@Param('id') id: string) { return this.jobs.remove(id); }

  @Post(':id/cancel') @HttpCode(200)
  cancel(@Param('id') id: string) { return { job: this.jobs.cancel(id) }; }

  @Post(':id/resume') @HttpCode(200)
  resume(@Param('id') id: string) { return { job: this.jobs.resume(id) }; }

  @Post(':id/check-status') @HttpCode(202)
  async status(@Param('id') id: string) { return { job: await this.jobs.checkStatus(id) }; }
}

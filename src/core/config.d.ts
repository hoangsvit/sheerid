import type { TaskConfig } from '../web/nest/job-types.js';
export function checkKeys(value: unknown, allowed: string[], label: string): void;
export function normalizeWebConfig(value: unknown): { concurrency: number };
export function normalizeConfig(raw: object, env?: object): Promise<TaskConfig>;

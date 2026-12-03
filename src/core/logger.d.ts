import type { ProgressEvent } from '../web/nest/job-types.js';
export function withLogSink<T>(sink: (entry: ProgressEvent) => void, run: () => T): T;
export function createLogger(runId: string, stream?: NodeJS.WritableStream): (event: string, metadata?: object) => void;

import { ServerResponse } from 'node:http';
export function applySecurityHeaders(response: ServerResponse): void;
export function sendError(response: ServerResponse, error: unknown): void;
export function json(response: ServerResponse, status: number, value: unknown): void;
export function sendStaticAsset(response: ServerResponse, type: string, load: () => Promise<Buffer>): Promise<void>;

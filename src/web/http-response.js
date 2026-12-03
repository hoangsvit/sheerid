import { AutomationError } from '../core/errors.js';

const securityHeaders = Object.freeze({
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
});

const statusByCode = new Map([
  ['JOB_NOT_FOUND', 404],
  ['SERVER_STOPPING', 409],
  ['JOB_ACTIVE', 409],
  ['STATUS_COOLDOWN', 429],
  ['STORAGE_ERROR', 503],
  ['FORBIDDEN', 403],
  ['BODY_TOO_LARGE', 413],
]);

export function applySecurityHeaders(response) {
  for (const [name, value] of Object.entries(securityHeaders)) {
    response.setHeader(name, value);
  }
}

export function json(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

export function sendError(response, error) {
  if (response.headersSent) {
    response.destroy();
    return;
  }
  const known = error instanceof AutomationError;
  const status = statusByCode.get(error?.code) ?? (known ? 400 : 500);
  json(response, status, {
    error: {
      code: known ? error.code : 'WEB_ERROR',
      message: known ? error.message : 'Request processing failed. Please retry.',
    },
  });
}

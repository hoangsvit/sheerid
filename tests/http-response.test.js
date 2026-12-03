import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AutomationError } from '../src/core/errors.js';
import { applySecurityHeaders, json, sendError, sendStaticAsset } from '../src/web/http-response.js';

function responseFixture() {
  return {
    headers: {},
    headersSent: false,
    setHeader(name, value) { this.headers[name] = value; },
    writeHead(status, headers) {
      this.status = status;
      Object.assign(this.headers, headers);
      this.headersSent = true;
    },
    end(body) { this.body = body; },
    destroy() { this.destroyed = true; },
  };
}

test('JSON responses retain the common security policy', () => {
  const response = responseFixture();
  applySecurityHeaders(response);
  json(response, 200, { ok: true });
  assert.equal(response.status, 200);
  assert.equal(response.headers['Cache-Control'], 'no-store');
  assert.equal(response.headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(response.headers['Referrer-Policy'], 'no-referrer');
  assert.equal(response.headers['X-Frame-Options'], 'DENY');
  assert.match(response.headers['Permissions-Policy'], /camera=\(\)/);
  assert.match(response.headers['Content-Security-Policy'], /object-src 'none'/);
  assert.match(response.headers['Content-Security-Policy'], /frame-ancestors 'none'/);
  assert.deepEqual(JSON.parse(response.body), { ok: true });
});

test('Known errors retain their status and response contract', () => {
  for (const [code, status] of [
    ['JOB_NOT_FOUND', 404], ['SERVER_STOPPING', 409], ['JOB_ACTIVE', 409],
    ['STATUS_COOLDOWN', 429], ['STORAGE_ERROR', 503], ['ASSET_UNAVAILABLE', 503], ['FORBIDDEN', 403],
    ['BODY_TOO_LARGE', 413], ['INVALID_CONFIG', 400],
  ]) {
    const response = responseFixture();
    sendError(response, new AutomationError(code, 'Public message'));
    assert.equal(response.status, status);
    assert.deepEqual(JSON.parse(response.body), { error: { code, message: 'Public message' } });
  }
});

test('Unexpected errors do not expose internal details', () => {
  const response = responseFixture();
  sendError(response, new Error('Private path and secret'));
  assert.equal(response.status, 500);
  assert.deepEqual(JSON.parse(response.body), {
    error: { code: 'WEB_ERROR', message: 'Request processing failed. Please retry.' },
  });
});

test('Errors after headers are sent destroy the response instead of writing twice', () => {
  const response = responseFixture();
  response.headersSent = true;
  sendError(response, new Error('Unexpected error'));
  assert.equal(response.destroyed, true);
  assert.equal(response.body, undefined);
});

test('Static asset read failure is sanitized and returns 503 before headers are sent', async () => {
  const response = responseFixture();
  applySecurityHeaders(response);
  try {
    await sendStaticAsset(response, 'text/javascript', async () => { throw new Error('private build path'); });
    assert.fail('Expected asset read to fail');
  } catch (error) {
    assert.equal(response.headersSent, false);
    sendError(response, error);
  }
  assert.equal(response.status, 503);
  assert.equal(JSON.parse(response.body).error.code, 'ASSET_UNAVAILABLE');
  assert.match(response.body, /npm run build:web/);
  assert.doesNotMatch(response.body, /private build path/);
  assert.equal(response.headers['Cache-Control'], 'no-store');
});

test('Static asset success retains content type and security headers', async () => {
  const response = responseFixture();
  applySecurityHeaders(response);
  const bytes = Buffer.from('fixture asset');
  await sendStaticAsset(response, 'text/javascript; charset=utf-8', async () => bytes);
  assert.equal(response.status, 200);
  assert.equal(response.headers['Content-Type'], 'text/javascript; charset=utf-8');
  assert.equal(response.headers['X-Frame-Options'], 'DENY');
  assert.equal(response.body, bytes);
});

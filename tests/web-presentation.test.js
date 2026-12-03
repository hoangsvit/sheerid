import assert from 'node:assert/strict';
import { test } from 'node:test';
import { jobBadgeVariant } from '../frontend/src/controller.js';

test('Status tone never implies verified eligibility from local completion alone', () => {
  assert.equal(jobBadgeVariant(undefined), 'secondary');
  assert.equal(jobBadgeVariant({state:'completed'}), 'secondary');
  assert.equal(jobBadgeVariant({state:'completed',result:{status:'verified'}}), 'secondary');
  assert.equal(jobBadgeVariant({state:'completed',result:{status:'verified',stateConfirmed:true}}), 'success');
  assert.equal(jobBadgeVariant({state:'completed',result:{status:'pending'}}), 'warning');
  assert.equal(jobBadgeVariant({state:'completed',result:{status:'manual'}}), 'warning');
  assert.equal(jobBadgeVariant({state:'completed',result:{status:'rejected'}}), 'destructive');
  assert.equal(jobBadgeVariant({state:'completed',result:{status:'verified',stateConfirmed:true,errorIds:['example']}}), 'destructive');
  assert.equal(jobBadgeVariant({state:'running'}), 'info');
  assert.equal(jobBadgeVariant({state:'failed'}), 'destructive');
});

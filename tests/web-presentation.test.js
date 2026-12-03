import assert from 'node:assert/strict';
import { test } from 'node:test';
import { jobBadgeVariant, resultLabel } from '../frontend/src/controller.js';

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

test('Verification success text requires explicit provider confirmation', () => {
  for (const result of [{status:'verified'}, {status:'verified',stateConfirmed:false}]) {
    assert.equal(resultLabel(result), 'Verification outcome unconfirmed');
    assert.notEqual(jobBadgeVariant({state:'completed',result}), 'success');
  }
  assert.equal(resultLabel({status:'verified',stateConfirmed:true}), 'Verification successful');
  assert.equal(resultLabel({status:'verified',stateConfirmed:true,currentStep:'error'}), 'Verification cannot continue (provider response)');
  assert.equal(resultLabel({status:'pending'}), 'Awaiting review');
});

// UI state and existing HTTP contract. No provider-specific calls are added.
export const states = { queued: 'Queued', running: 'Running', cancelling: 'Stopping', completed: 'Completed', cancelled: 'Stopped', failed: 'Failed' };
export function resultLabel(record) {
  if (record.code === 'CANCELLED' || record.status === 'cancelled') return 'Task stopped';
  if (record.code === 'SERVICE_INTERRUPTED') return 'Service interrupted. Check current status.';
  if (record.stateConfirmed && (record.currentStep === 'error' || record.errorIds?.length)) return 'Verification cannot continue (provider response)';
  if (record.code === 'API_RATE_LIMITED') return 'Status unavailable (HTTP 429)';
  if (['PROXY_START_FAILED', 'PROXY_UNAVAILABLE', 'INVALID_PROXY', 'INVALID_SYSTEM_PROXY'].includes(record.code)) return 'Proxy connection failed. Check your proxy settings.';
  const stage = record.documentStage ?? record.stage;
  const querying = ['starting', 'preflight', 'query_status'].includes(stage);
  if (['API_NETWORK_ERROR', 'API_TIMEOUT', 'STATUS_REQUEST_FAILED', 'STATUS_REQUEST_TIMEOUT'].includes(record.code)) {
    return querying ? 'Status query failed. Check the network or proxy.'
      : stage === 'upload_bytes' ? 'File upload failed. Check the network or proxy.' : 'Network request failed. Check the network or proxy.';
  }
  if (['API_HTTP_ERROR', 'STATUS_HTTP_ERROR', 'API_RESPONSE_INVALID', 'STATUS_RESPONSE_INVALID'].includes(record.code)) {
    return querying ? 'Status query failed. Please retry later.' : 'API request failed. Please retry later.';
  }
  if (record.status === 'failed') {
    return record.currentStep === 'error' || record.errorIds?.length
      || ['VERIFICATION_UNAVAILABLE', 'HTTP_CLIENT_ERROR', 'SERVER_VALIDATION_ERROR'].includes(record.code)
      ? 'Verification failed' : 'Task execution failed';
  }
  if (record.status === 'verified') return record.stateConfirmed === true ? 'Verification successful' : 'Verification outcome unconfirmed';
  return ({ rejected: 'Verification failed', filled: 'Information entered', manual: 'Waiting for manual input',
    pending: 'Awaiting review', submission_unknown: 'Awaiting submission confirmation' })[record.status] ?? 'Task completed';
}

// Display milestones, not keystrokes. The API cursor still consumes every event.
function activity(record) {
  if (['run_finished', 'web_finished'].includes(record.event)) {
    const label = resultLabel(record);
    return { text: label, resultKey: label };
  }
  if (record.event === 'stage_started') {
    const text = { launch: 'Preparing information', fill: 'Preparing information', submit: 'Submitting information',
      document: 'Waiting for document upload', read_document: 'Waiting for document upload', cancel_sso: 'Waiting for document upload',
      initiate_upload: 'Waiting for document upload', upload_bytes: 'Waiting for document upload' }[record.stage];
    return text ? { text } : null;
  }
  if (record.event === 'stage_completed' && record.stage === 'upload_bytes') return { text: 'Document uploaded' };
  if (['waiting_for_review', 'verification_status'].includes(record.event)) {
    if (record.code === 'AWAITING_WRITE_CONFIRMATION') return { text: 'Awaiting submission confirmation' };
    if (record.currentStep === 'emailLoop') return { text: 'Waiting for email verification' };
    if (record.currentStep === 'pending') return { text: 'Awaiting review' };
    if (record.event === 'waiting_for_review') return { text: ({ docUpload: 'Additional documents requested',
      sso: 'School sign-in required', collectStudentPersonalInfo: 'Waiting for server confirmation' })[record.currentStep] ?? 'Waiting for provider status' };
    return null;
  }
  const text = {
    web_queued: 'Added to queue', web_started: 'Checking current status', web_cancelling: 'Stopping task', web_resumed: 'Task resumed',
    web_status_check: 'Status check requested', web_recovered: 'Restored after service interruption; check current status',
    document_refetch: 'Waiting for document upload', submission_uncertain: 'Awaiting submission confirmation',
    status_query_retry: 'Status query temporarily failed; retrying',
  }[record.event];
  return text ? { text } : null;
}



// A completed local task is not necessarily a confirmed provider success.
export function jobBadgeVariant(job) {
  if (!job) return 'secondary';
  if (job.state === 'failed') return 'destructive';
  if (job.state === 'cancelled' || job.state === 'cancelling') return 'warning';
  if (job.state === 'queued' || job.state === 'running') return 'info';
  const result = job.result;
  if (result?.status === 'failed' || result?.status === 'rejected' || (result?.stateConfirmed && (result.currentStep === 'error' || result.errorIds?.length))) return 'destructive';
  if (result?.status === 'verified' && result.stateConfirmed === true) return 'success';
  if (['pending', 'manual', 'submission_unknown', 'document_required', 'sso_required', 'email_required', 'human_verification_required'].includes(result?.status)) return 'warning';
  return 'secondary';
}

const blankFields = () => ({ url: '', firstName: '', lastName: '', birthDate: '', proxy: '' });
export function providerText(job) {
  if (!job) return { description: '', codes: '' };
  const result = job.result ?? {};
  const confirmed = result.stateConfirmed === true && result.currentStep;
  const source = confirmed ? result : job.providerState;
  const step = source?.currentStep ?? result.lastKnownStep;
  const checkedAt = source?.stateCheckedAt ?? result.lastKnownAt;
  const time = checkedAt ? ' · Received ' + new Date(checkedAt).toLocaleString() : '';
  const description = confirmed ? 'Last provider response: ' + step + time
    : step ? 'Current verification state is unconfirmed. Last known: ' + step + time
      : 'Current verification state is unconfirmed. No validated provider response is available.';
  const codes = [
    source?.errorIds?.length ? (confirmed ? 'Provider' : 'Last confirmed') + ' error codes: ' + source.errorIds.join(', ') : '',
    source?.rejectionReasons?.length ? (confirmed ? 'Provider' : 'Last confirmed') + ' rejection reasons: ' + source.rejectionReasons.join(', ') : '',
    result.responseErrorIds?.length ? 'API response codes (state unconfirmed): ' + result.responseErrorIds.join(', ') : '',
    result.responseRejectionReasons?.length ? 'API response reasons (state unconfirmed): ' + result.responseRejectionReasons.join(', ') : '',
  ].filter(Boolean).join(' · ');
  return { description, codes };
}
export function createWorkbenchController() {
  let token, selectedId, selectedJob, cursor = 0, selectionVersion = 0;
  let busy = false, connected = false, fillingSaved = false, connecting;
  let connectionState = 'connecting', connectionLabel = 'Connecting', errorMessage = '';
  let fields = blankFields(), queue = { jobs: [], running: 0, queued: 0, concurrency: 1 };
  let logs = [], attempts = [], lastActivity = '', queueLoaded = false;
  const displayedResults = new Set(), pendingActions = new Set(), listeners = new Set();
  let pollTimer, cooldownTimer, polling = false, pollRequested = false, queueActive = false;
  let snapshot;
  try { selectedId = sessionStorage.getItem('workbench-selected-job') ?? undefined; } catch { /* optional */ }
  function publish() {
    const remaining = Math.max(0, Date.parse(selectedJob?.retryAt) - Date.now()) || 0;
    snapshot = { fields, queue, queueLoaded, selectedId, job: selectedJob, logs, attempts,
      connected, connectionState, connectionLabel, error: errorMessage, busy, fillingSaved,
      pending: pendingActions.has(selectedId), cooldown: Math.ceil(remaining / 1000) };
    for (const listener of listeners) listener();
    clearTimeout(cooldownTimer);
    if (remaining > 0) cooldownTimer = setTimeout(publish, Math.min(remaining, 1000));
  }
  function error(message = '') { errorMessage = message; publish(); }
  async function api(path, options = {}) {
    const response = await fetch(path, { ...options, headers: { 'X-Local-Token': token ?? '', ...options.headers } });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(data.error?.message ?? 'Request failed (' + response.status + ')'), { status: response.status });
    return data;
  }
  function render(job, records = []) {
    selectedJob = job;
    const next = [...logs];
    for (const record of records) {
      if (record.sequence <= cursor) continue;
      cursor = Math.max(cursor, record.sequence);
      if (['web_resumed','web_status_check'].includes(record.event)) { lastActivity = ''; displayedResults.clear(); }
      const entry = activity(record);
      if (!entry || entry.text === lastActivity || (entry.resultKey && displayedResults.has(entry.resultKey))) continue;
      lastActivity = entry.text;
      if (entry.resultKey) displayedResults.add(entry.resultKey);
      next.push({ sequence: record.sequence, time: record.time, text: entry.text });
    }
    if (records.length) logs = next.slice(-200);
    publish();
  }
  function resetHistory() { cursor = 0; lastActivity = ''; displayedResults.clear(); logs = []; attempts = []; }
  function selectJob(job) {
    if (selectedId !== job.id) { selectionVersion++; resetHistory(); }
    selectedId = job.id;
    try { sessionStorage.setItem('workbench-selected-job', selectedId); } catch { /* optional */ }
    render(job);
  }
  function clearSelection() {
    selectionVersion++; selectedId = selectedJob = undefined; resetHistory();
    try { sessionStorage.removeItem('workbench-selected-job'); } catch { /* optional */ }
    publish();
  }
  function requestPoll() {
    clearTimeout(pollTimer);
    if (polling) { pollRequested = true; return; }
    void poll();
  }
  async function poll() {
    if (polling || !connected) return;
    polling = true; pollRequested = false;
    try {
      const requestedVersion = selectionVersion;
      const received = await api('/api/jobs');
      if (received.storageError) error(received.storageError);
      if (selectionVersion !== requestedVersion) return;
      queue = received; queueLoaded = true;
      queueActive = queue.jobs.some(job => !job.finishedAt);
      if (!selectedId || !queue.jobs.some(job => job.id === selectedId)) {
        const next = queue.jobs.find(job => !job.finishedAt) ?? queue.jobs.at(-1);
        if (next) selectJob(next);
        else if (selectedId) clearSelection();
      }
      publish();
      const id = selectedId, version = selectionVersion;
      const job = queue.jobs.find(job => job.id === id);
      if (job) {
        if (!job.finishedAt || job.lastSequence > cursor) {
          const data = await api('/api/jobs/' + id + '?after=' + cursor);
          if (selectedId === id && selectionVersion === version) { attempts = data.attempts ?? []; render(data.job, data.events); }
        } else render(job);
      }
    } catch (reason) {
      error('Progress connection lost: ' + reason.message + '。' + (queueActive || !queueLoaded ? 'Reconnecting.' : 'Refresh the page and try again.'));
    } finally {
      polling = false;
      if (connected && (pollRequested || queueActive || !queueLoaded)) pollTimer = setTimeout(poll, pollRequested ? 0 : 1000);
    }
  }
  function connect() {
    if (connecting) return connecting;
    connecting = (async () => {
      try {
        const session = await api('/api/session');
        token = session.token; connected = true; connectionState = 'ok'; connectionLabel = 'Service connected'; errorMessage = '';
        publish(); requestPoll(); return true;
      } catch (reason) {
        connected = false; token = undefined; connectionState = 'error'; connectionLabel = 'Service disconnected'; error(reason.message); return false;
      } finally { connecting = undefined; }
    })();
    return connecting;
  }
  async function submit() {
    if (busy) return false;
    errorMessage = '';
    const input = Object.fromEntries(Object.entries(fields).map(([name,value]) => [name,value.trim()]));
    busy = true; publish();
    try {
      if (!connected && !await connect()) return false;
      const { job } = await api('/api/jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
      selectJob(job);
      return true;
    } catch (reason) { error(reason.message); return false; }
    finally { busy = false; publish(); requestPoll(); }
  }
  async function taskAction(action) {
    const id = selectedId;
    if (!id || pendingActions.has(id)) return;
    pendingActions.add(id); selectionVersion++; errorMessage = ''; publish();
    try {
      if (action === 'delete') {
        await api('/api/jobs/' + id, { method: 'DELETE' }); selectionVersion++;
        if (selectedId === id) clearSelection();
      } else {
        const { job } = await api('/api/jobs/' + id + '/' + action, { method: 'POST' });
        if (selectedId === id) { selectionVersion++; render(job); }
      }
    } catch (reason) { error(reason.message); }
    finally { pendingActions.delete(id); publish(); requestPoll(); }
  }
  async function fillSaved() {
    if (busy || fillingSaved) return;
    fillingSaved = true; errorMessage = ''; publish();
    try {
      if (!connected && !await connect()) return;
      const profile = await api('/api/form-defaults');
      fields = { ...fields, firstName: profile.firstName, lastName: profile.lastName, birthDate: profile.birthDate };
    } catch (reason) { error(reason.message); }
    finally { fillingSaved = false; publish(); }
  }
  publish();
  return {
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    getSnapshot() { return snapshot; },
    connect, submit, taskAction, fillSaved,
    async waitingLinks(links, removeId) {
      if (!connected && !await connect()) throw new Error('Service disconnected');
      if (removeId) return (await api('/api/waiting-links/' + encodeURIComponent(removeId), { method: 'DELETE' })).links;
      if (links === undefined) return (await api('/api/waiting-links')).links;
      return (await api('/api/waiting-links', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ links }) })).links;
    },
    setField(name,value) { fields = { ...fields, [name]: value }; publish(); },
    resetForm() { fields = blankFields(); error(); },
    select(job) { selectJob(job); requestPoll(); },
  };
}

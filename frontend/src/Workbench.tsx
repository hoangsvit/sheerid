import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';
import { Badge, Button, Card, Input } from './components/ui';

export default function Workbench() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to workspace</a>
      <header className="site-header">
        <div className="header-inner">
          <Button asChild variant="link"><a className="brand" href="/"><span className="brand-mark" aria-hidden="true"><ShieldCheck aria-hidden="true" size={24} /></span><span className="brand-name">Verification Workbench<small>Local console</small></span></a></Button>
          <Badge id="connection" role="status">Connecting</Badge>
        </div>
      </header>
      <main id="main">
        <div className="intro">
          <span className="eyebrow">WORKSPACE / VERIFICATION</span>
          <h1>Verification workspace</h1>
          <p>Enter authorized details and review task progress in one place.</p>
        </div>
        <div className="notice" role="note"><Info className="notice-icon" aria-hidden="true" /><p><strong>Authorized use only.</strong> Provide truthful information and valid documents that you have permission to submit. Eligibility is determined by the verification provider.</p></div>
        <div className="workspace">
          <form id="task-form" autoComplete="off" aria-labelledby="task-heading">
            <fieldset id="form-fields">
              <Card as="section" className="form-card">
                <div className="section-title">
                  <div><h2 id="task-heading">Verification task</h2><p className="hint">Enter the details for your existing verification.</p></div>
                  <Button id="fill-saved" type="button" variant="secondary" className="small">Fill saved data</Button>
                </div>
                <div className="form-body">
                  <label>Verification URL<Input name="url" type="url" required placeholder="https://…" aria-describedby="url-help" /><span className="field-hint" id="url-help">Use the full link containing your verification ID.</span></label>
                  <div className="grid">
                    <label>First name<Input name="firstName" required maxLength={150} autoComplete="off" /></label>
                    <label>Last name<Input name="lastName" required maxLength={150} autoComplete="off" /></label>
                  </div>
                  <label>Date of birth<Input name="birthDate" type="date" required min="1900-01-01" /></label>
                  <label>Proxy<Input name="proxy" placeholder="Optional" aria-describedby="proxy-help" /><span className="field-hint" id="proxy-help">Leave blank for a direct connection; supports host:port:username:password.</span></label>
                </div>
                <div className="actions">
                  <Button id="start" type="submit" variant="primary" disabled>Add to queue</Button>
                  <Button type="reset" variant="secondary">Clear form</Button>
                </div>
              </Card>
            </fieldset>
            <p id="form-error" className="error" role="alert" hidden></p>
            <p className="privacy">Other settings come from the local configuration file. A blank proxy uses a direct connection.</p>
          </form>
          <Card as="aside" className="progress" aria-labelledby="jobs-heading">
            <div className="section-title progress-heading"><div><h2 id="jobs-heading">Saved jobs</h2><p className="hint">History is retained across restarts.</p></div><Badge id="job-state">Not started</Badge></div>
            <div className="section-body">
              <p id="queue-summary" className="hint" aria-live="polite">Loading queue</p>
              <ul id="jobs" aria-label="Task queue"></ul>
              <div className="job-details">
                <p id="selected-job" className="hint"></p>
                <p id="job-summary" className="hint" aria-live="polite"></p>
                <p id="verification-state" className="hint" aria-live="polite"></p>
                <p id="provider-codes" className="hint" hidden></p>
                <p id="check-hint" className="hint">Check status reads the existing verification once, without submitting information or documents.</p>
                <div className="task-actions">
                  <Button id="check-status" variant="secondary" type="button" hidden>Check status</Button>
                  <Button id="cancel" variant="secondary" className="cancel" type="button" disabled>Stop task</Button>
                  <Button id="resume" variant="secondary" className="cancel" type="button" hidden>Resume task</Button>
                  <Button id="delete" variant="secondary" className="cancel" type="button" hidden>Delete selected task</Button>
                </div>
              </div>
              <section className="log-section" aria-labelledby="log-title">
                <div className="log-heading"><h3 id="log-title">Activity log</h3><span id="log-count">0 events</span></div>
                <ol id="logs" aria-label="Activity log" aria-live="polite"><li className="empty">Task progress will appear here after it starts.</li></ol>
              </section>
              <details id="attempt-history"><summary>Request history</summary><ol id="attempts"></ol></details>
            </div>
          </Card>
        </div>
        <footer><span>Verification Workbench · Local workspace</span><span>Tasks run in queue order</span></footer>
      </main>
    </>
  );
}

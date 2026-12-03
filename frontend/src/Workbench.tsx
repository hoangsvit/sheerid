import { useEffect, useState, useSyncExternalStore } from 'react';
import { ShieldCheck, Info, ListChecks, AlertCircle, Sun, Moon, Monitor, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/components/ui/empty';
import { createWorkbenchController, states, resultLabel, providerText, jobBadgeVariant, type Job, type Fields } from './controller.js';

import { applyTheme, readTheme, nextTheme, type ThemeChoice } from './theme';

const controller = createWorkbenchController();
const themeIcons = {system: Monitor, light: Sun, dark: Moon};
const badgeVariant = (state?: string) => state === 'completed' || state === 'ok' ? 'success' as const
  : state === 'failed' || state === 'error' ? 'destructive' as const
  : state === 'queued' || state === 'running' ? 'info' as const
  : state === 'cancelling' || state === 'cancelled' ? 'warning' as const : 'secondary' as const;
const jobLabel = (job: Job) => job.finishedAt && job.result ? resultLabel(job.result) : states[job.state];
const formatTime = (value:string) => new Date(value).toLocaleString();

export default function Workbench() {
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot);
  const { job, queue, logs, attempts, fields, connected, busy, fillingSaved, pending, cooldown } = state;
  const [updatingList, setUpdatingList] = useState(false);
  const disabled = busy || fillingSaved || updatingList;
  const [theme,setTheme] = useState<ThemeChoice>(readTheme);
  const [showProxy,setShowProxy] = useState(false);
  const [waitingLinks, setWaitingLinks] = useState('');
  const links = [...new Set(waitingLinks.split(/\r?\n/).map(line => line.trim()).filter(Boolean))];
  const [savedLinks, setSavedLinks] = useState<string[]>([]);
  const [listError, setListError] = useState('');
  function loadLink(url: string) {
    controller.resetForm();
    controller.setField('url', url);
  }
  async function updateList(action: 'read' | 'save' | 'remove', advance = false) {
    setUpdatingList(true);
    setListError('');
    try {
      const first = savedLinks[0] && new URL(savedLinks[0]);
      const removeId = action === 'remove' && first
        ? first.searchParams.get('verificationId') || first.pathname.split('/').filter(Boolean).at(-1) : undefined;
      const list = await controller.waitingLinks(action === 'save' ? links : undefined, removeId);
      setSavedLinks(list);
      if (action === 'save') setWaitingLinks('');
      if (advance) loadLink(list[0] ?? '');
    } catch (reason) {
      setListError(reason instanceof Error ? reason.message : 'Unable to access waiting links');
    } finally { setUpdatingList(false); }
  }
  async function submitCurrent() {
    if (await controller.submit() && savedLinks.length) {
      controller.resetForm();
      await updateList('read', true);
    }
  }
  const ThemeIcon = themeIcons[theme];
  useEffect(() => { setShowProxy(false); }, [busy]);
  // Mask sensitive values when the user leaves the tab or window.
  useEffect(() => {
    const hide = () => setShowProxy(false);
    const onVisibility = () => { if (document.hidden) hide(); };
    window.addEventListener('blur', hide);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', hide);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
  const checking = job?.operation === 'status' && !job.finishedAt;
  const provider = providerText(job);
  const summary = job ? [job.result ? resultLabel(job.result) : job.operation === 'status' ? 'Reading current status' : '',
    job.createdAt ? 'Created ' + formatTime(job.createdAt) : '', job.lastCheckedAt ? 'Last check attempted ' + formatTime(job.lastCheckedAt) : ''].filter(Boolean).join(' · ') : '';
  useEffect(() => { void controller.connect(); }, []);
  useEffect(() => {
    const viewport = document.getElementById('logs-viewport');
    if (viewport) viewport.scrollTop = viewport.scrollHeight;
  }, [logs]);
  const fieldProps = (name:keyof Fields) => ({ name, id:'field-' + name, value:fields[name], onChange:(event:React.ChangeEvent<HTMLInputElement>)=>controller.setField(name,event.target.value), disabled });
  return (
    <>
      <a className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:p-3 focus:bg-card" href="#main">Skip to workspace</a>
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <a href="/" className="flex min-w-0 items-center gap-3 no-underline text-foreground">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary"><ShieldCheck size={23} aria-hidden="true"/></span>
            <span className="min-w-0"><span className="block text-sm font-semibold">Verification Workbench</span><span className="block text-xs text-muted-foreground">Local console</span></span>
          </a>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Badge id="connection" role="status" variant={badgeVariant(state.connectionState)}>{state.connectionLabel}</Badge>
            <Button id="theme-toggle" type="button" variant="outline" size="icon" aria-label={`Appearance: ${theme}. Switch to ${nextTheme(theme)}`} title={`Appearance: ${theme}`} onClick={()=>{const next=nextTheme(theme);applyTheme(next);setTheme(next);}}><ThemeIcon aria-hidden="true"/></Button>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
        <div className="mb-5">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Workspace / Verification</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Verification workspace</h1>
          <p className="mt-2 text-sm text-muted-foreground">Enter authorized details and review task progress in one place.</p>
        </div>
        <Alert role="note" variant="info" className="mb-6">
          <Info aria-hidden="true" /><AlertTitle>Authorized use only</AlertTitle>
          <AlertDescription>Provide truthful information and valid documents that you have permission to submit. Eligibility is determined by the verification provider.</AlertDescription>
        </Alert>
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <form id="task-form" aria-busy={disabled} autoComplete="off" aria-labelledby="task-heading" className="min-w-0" onSubmit={event=>{event.preventDefault();void submitCurrent();}} onReset={event=>{event.preventDefault();controller.resetForm();setWaitingLinks('');setShowProxy(false);}}>
            <fieldset id="form-fields" className="min-w-0" disabled={disabled}>
              <Card>
                <CardHeader>
                  <CardTitle><h2 id="task-heading">Verification task</h2></CardTitle>
                  <CardDescription>Enter the details for your existing verification.</CardDescription>
                  <CardAction><Button id="fill-saved" type="button" variant="outline" size="sm" disabled={disabled} onClick={()=>void controller.fillSaved()}>{fillingSaved?'Filling…':'Fill saved data'}</Button></CardAction>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="field-url">Verification URL</Label>
                    <Input {...fieldProps('url')} name="url" type="url" required placeholder="https://…" aria-describedby="url-help" size="lg"/>
                    <p id="url-help" className="text-xs text-muted-foreground">Use the full link containing your verification ID.</p>
                  </div>
                  <details className="rounded-lg border p-3" onToggle={event => { if (event.currentTarget.open) void updateList('read'); }}>
                    <summary className="cursor-pointer text-sm font-medium">Waiting links{savedLinks.length > 0 && ` (${savedLinks.length})`}</summary>
                    <div className="mt-3 grid gap-2">
                      <Label htmlFor="waiting-links">Paste one verification URL per line</Label>
                      <textarea id="waiting-links" rows={5} value={waitingLinks} spellCheck={false}
                        className="w-full rounded-md border bg-background p-2 text-sm"
                        onChange={event => setWaitingLinks(event.target.value)} />
                      <p className="text-xs text-muted-foreground">Save the list before closing this tab. Each link requires individual review.</p>
                      <Button type="button" variant="outline" disabled={disabled || !links.length}
                        onClick={() => void updateList('save', !fields.url)}>Save waiting links</Button>
                      {savedLinks.length > 0 && <div className="grid gap-2">
                        <p className="break-all text-xs">Next of {savedLinks.length}: {savedLinks[0]}</p>
                        {!fields.url && <Button type="button" variant="outline" onClick={() => loadLink(savedLinks[0])}>Load first link</Button>}
                        <Button type="button" variant="outline" onClick={() => void updateList('remove', fields.url === savedLinks[0])}>Remove first link</Button>
                      </div>}

                    </div>
                  </details>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2 min-w-0"><Label htmlFor="field-firstName">First name</Label><Input {...fieldProps('firstName')} name="firstName" required maxLength={150} size="lg"/></div>
                    <div className="grid gap-2 min-w-0"><Label htmlFor="field-lastName">Last name</Label><Input {...fieldProps('lastName')} name="lastName" required maxLength={150} size="lg"/></div>
                  </div>
                  <div className="grid gap-2"><Label htmlFor="field-birthDate">Date of birth</Label><Input {...fieldProps('birthDate')} name="birthDate" type="date" min="1900-01-01" required size="lg"/></div>
                  <div className="grid gap-2"><Label htmlFor="field-proxy">Proxy</Label><div className="flex min-w-0 items-center gap-2"><Input {...fieldProps('proxy')} name="proxy" type={showProxy?"text":"password"} autoComplete="off" spellCheck={false} placeholder="Optional" aria-describedby="proxy-help" size="lg"/><Button id="proxy-visibility" type="button" size="icon-lg" variant="outline" aria-controls="field-proxy" aria-pressed={showProxy} aria-label={showProxy?"Hide proxy details":"Show proxy details"} onClick={()=>setShowProxy(!showProxy)}>{showProxy?<EyeOff aria-hidden="true"/>:<Eye aria-hidden="true"/>}</Button></div><p id="proxy-help" className="text-xs text-muted-foreground">Leave blank for a direct connection; supports host:port:username:password.</p></div>
                </CardContent>
                <CardFooter className="flex flex-wrap gap-2 border-t">
                  <Button id="start" type="submit" size="lg" disabled={disabled}>{busy?'Adding…':'Add to queue'}</Button>
                  <Button type="reset" variant="outline" size="lg" disabled={disabled}>Clear form</Button>
                </CardFooter>
              </Card>
            </fieldset>
            <Alert id="form-error" variant="destructive" hidden={!state.error} className="mt-3 break-words"><AlertCircle aria-hidden="true"/><AlertDescription>{state.error}</AlertDescription></Alert>
            {listError && <p role="alert" className="mt-3 text-sm text-destructive">{listError}</p>}
            <p className="mt-3 text-xs text-muted-foreground">Other settings come from the local configuration file. A blank proxy uses a direct connection.</p>
          </form>
          <section className="min-w-0" aria-labelledby="jobs-heading">
            <Card>
              <CardHeader>
                <CardTitle><h2 id="jobs-heading">Saved jobs</h2></CardTitle>
                <CardDescription>History is retained across restarts.</CardDescription>
                <CardAction><Badge id="job-state" variant={jobBadgeVariant(job)} className="max-w-full h-auto whitespace-normal break-words text-left">{job?(job.state==='completed'&&job.result?resultLabel(job.result):states[job.state]):'Not started'}</Badge></CardAction>
              </CardHeader>
              <CardContent className="min-w-0 space-y-4">
                <p id="queue-summary" className="rounded-lg bg-muted px-3 py-2 text-xs font-medium" aria-live="polite">{state.queueLoaded?'Running '+queue.running+' / '+queue.concurrency+' · Queued '+queue.queued:'Loading queue'}</p>
                <ScrollArea className="min-w-0" viewportProps={{className:'max-h-64', 'aria-label':'Task queue'}} contentProps={{className:'!min-w-0'}}>
                  <ul id="jobs" className="space-y-2" aria-label="Task queue">
                    {queue.jobs.map(item=><li key={item.id}><Button type="button" data-job-id={item.id} aria-pressed={item.id===state.selectedId} variant={item.id===state.selectedId?'secondary':'outline'} className="h-auto min-h-10 w-full min-w-0 justify-between gap-2 px-3 py-2 text-left whitespace-normal" onClick={()=>controller.select(item)}><span className="min-w-0 break-all font-mono text-xs">{item.id}</span><span className="min-w-0 break-words text-right text-xs text-muted-foreground">{jobLabel(item)}{item.state==='queued'?' · Position '+item.queuePosition:''}</span></Button></li>)}
                    {queue.jobs.length===0&&<li><Empty className="py-4"><EmptyHeader><EmptyTitle>No saved jobs yet</EmptyTitle><EmptyDescription>Task history will appear here.</EmptyDescription></EmptyHeader></Empty></li>}
                  </ul>
                </ScrollArea>
                <Separator/>
                <div className="space-y-2 text-xs" hidden={!job}>
                  <p id="selected-job" className="break-all font-mono text-muted-foreground">{job?.id??''}</p>
                  <p id="job-summary" aria-live="polite" className="break-words font-medium">{summary}</p>
                  <p id="verification-state" aria-live="polite" className="break-words text-muted-foreground">{provider.description}</p>
                  <p id="provider-codes" hidden={!provider.codes} className="break-words rounded-md bg-muted p-2">{provider.codes}</p>
                  <p id="check-hint" className="text-muted-foreground">Check status reads the existing verification once, without submitting information or documents.</p>
                  <div className="flex flex-wrap gap-2">
                    <Button id="check-status" type="button" variant="outline" hidden={!job?.finishedAt&&!checking} disabled={!connected||!job?.finishedAt||pending||cooldown>0} onClick={()=>void controller.taskAction('check-status')}>{checking?'Checking status…':cooldown>0?'Check status in '+cooldown+'s':'Check status'}</Button>
                    <Button id="cancel" type="button" variant="destructive-outline" hidden={Boolean(job?.finishedAt)||job?.state==='cancelled'} disabled={!connected||!job||Boolean(job.finishedAt)||job.state==='cancelling'||pending} onClick={()=>void controller.taskAction('cancel')}>Stop task</Button>
                    <Button id="resume" type="button" variant="outline" hidden={!job?.canResume} disabled={!connected||!job?.finishedAt||pending} onClick={()=>void controller.taskAction('resume')}>Resume task</Button>
                    <Button id="delete" type="button" variant="destructive-outline" hidden={!job?.finishedAt||!['completed','failed','cancelled'].includes(job.state)} disabled={!connected||pending} onClick={()=>void controller.taskAction('delete')}>Delete selected task</Button>
                  </div>
                </div>
                <Separator/>
                <div className="flex items-center justify-between gap-2"><h3 className="flex items-center gap-2 text-sm font-medium"><ListChecks size={16} aria-hidden="true"/>Activity log</h3><span id="log-count" className="text-xs text-muted-foreground">{logs.length} events</span></div>
                <ScrollArea className="rounded-lg border bg-muted/40" viewportProps={{id:'logs-viewport',className:'max-h-64','aria-label':'Activity log'}} contentProps={{className:'!min-w-0'}}>
                  <ol id="logs" aria-label="Activity log" role="log" aria-live="polite" aria-relevant="additions text" className="min-h-20 divide-y px-3">
                    {logs.length===0?<li className="empty py-5 text-center text-xs text-muted-foreground">Task progress will appear here after it starts.</li>:logs.map(item=><li key={item.sequence} className="break-words py-3 text-xs"><time className="mb-1 block text-muted-foreground">{new Date(item.time).toLocaleTimeString()}</time>{item.text}</li>)}
                  </ol>
                </ScrollArea>
                <Accordion id="attempt-history" variant="contained">
                  <AccordionItem value="requests"><AccordionTrigger id="attempt-history-trigger">Request history ({attempts.length})</AccordionTrigger>
                    <AccordionContent keepMounted><ol id="attempts" className="list-decimal space-y-2 ps-4 text-xs text-muted-foreground">{attempts.map((item,index)=><li key={index} className="break-words">{formatTime(item.finishedAt)} · {item.operation==='status'?'Status check':'Verification task'} · {resultLabel(item.result??{})}</li>)}</ol></AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </section>
        </div>
        <footer className="mt-8 flex flex-wrap justify-between gap-2 border-t py-4 text-xs text-muted-foreground"><span>Verification Workbench · Local workspace</span><span>Tasks run in queue order</span></footer>
      </main>
    </>
  );
}

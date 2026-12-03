export interface WorkflowResult {
  [key: string]: unknown;
  status?: string;
  code?: string;
  stage?: string;
  currentStep?: string;
  stateConfirmed?: boolean;
  stateCheckedAt?: string | null;
  retryAfterSeconds?: number;
  lastKnownStep?: string;
  lastKnownAt?: string | null;
  uncertainStage?: string;
  documentStage?: string;
}
export interface ProgressEvent extends WorkflowResult {
  event: string;
  time?: string;
}
export interface TaskConfig {
  browser: { autoFill: boolean };
  web: { concurrency: number };
  proxy: unknown;
}
export interface Job {
  id: string;
  state: 'queued' | 'running' | 'cancelling' | 'completed' | 'failed' | 'cancelled';
  mode: 'submit' | 'manual';
  operation: 'status' | 'submit';
  stage: string;
  createdAt: string;
  queuedAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  result: WorkflowResult | null;
  providerState: WorkflowResult | null;
  events: (ProgressEvent & { sequence: number })[];
  attempts: object[];
  sequence: number;
  controller: AbortController;
  done: Promise<void>;
  resolveDone: () => void;
  config?: TaskConfig;
  statusProxy?: unknown;
  resumeUncertainStage?: string;
  lastCheckedAt?: string;
  retryAt?: string | null;
}

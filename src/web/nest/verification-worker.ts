import { withLogSink } from '../../core/logger.js';

import type { ProgressEvent, WorkflowResult, TaskConfig } from './job-types.js';

interface Execution {
  operation: string;
  mode: string;
  controller: AbortController;
  resumeUncertainStage?: string;
}
interface Options {
  submit: boolean;
  statusOnly: boolean;
  signal: AbortSignal;
  resumeUncertainStage?: string;
}

export class VerificationWorker {
  constructor(private readonly workflow: (config: TaskConfig, options: Options) => Promise<WorkflowResult>) {}

  run(job: Execution, config: TaskConfig, record: (entry: ProgressEvent) => void) {
    const statusOnly = job.operation === 'status';
    return withLogSink(record, () => this.workflow(config, {
      submit: !statusOnly && job.mode === 'submit',
      statusOnly,
      signal: job.controller.signal,
      resumeUncertainStage: statusOnly ? undefined : job.resumeUncertainStage,
    }));
  }
}

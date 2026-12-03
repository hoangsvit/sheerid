import type { TaskConfig, WorkflowResult } from '../web/nest/job-types.js';
export function runWorkflow(config: TaskConfig, options: object): Promise<WorkflowResult>;

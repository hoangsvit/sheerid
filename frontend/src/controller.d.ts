export type Fields = {url:string;firstName:string;lastName:string;birthDate:string;proxy:string};
export type JobState = 'queued'|'running'|'cancelling'|'completed'|'cancelled'|'failed';
export type Result = { status?:string;code?:string;currentStep?:string;stateConfirmed?:boolean;errorIds?:string[];rejectionReasons?:string[];[key:string]:unknown };
export type Job = {id:string;state:JobState;finishedAt?:string|null;createdAt?:string;lastCheckedAt?:string;operation?:string;result?:Result|null;canResume?:boolean;retryAt?:string;queuePosition?:number;lastSequence?:number};
export type Snapshot = {fields:Fields;queue:{jobs:Job[];running:number;queued:number;concurrency:number};queueLoaded:boolean;selectedId?:string;job?:Job;logs:{sequence:number;time:string;text:string}[];attempts:{finishedAt:string;operation:string;result?:Result}[];connected:boolean;connectionState:string;connectionLabel:string;error:string;busy:boolean;fillingSaved:boolean;pending:boolean;cooldown:number};
export const states: Record<JobState,string>;
export function resultLabel(record:Result):string;
export function providerText(job?:Job):{description:string;codes:string};
export function createWorkbenchController():{subscribe(listener:()=>void):()=>void;getSnapshot():Snapshot;connect():Promise<boolean>;submit():Promise<boolean>;waitingLinks(links?:string[],removeId?:string):Promise<string[]>;taskAction(action:'cancel'|'resume'|'delete'|'check-status'):Promise<void>;fillSaved():Promise<void>;setField(name:keyof Fields,value:string):void;resetForm():void;select(job:Job):void};

export function jobBadgeVariant(job?:Job):'secondary'|'success'|'warning'|'destructive'|'info';

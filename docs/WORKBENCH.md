# Web workbench

[Documentation index](README.md)

The local interface separates the task queue, activity history and provider verification state. It does not guarantee an eligibility outcome.

## Interface

| Area | Purpose |
| --- | --- |
| Verification task | Form for authorized details |
| Saved jobs | Queue summary and saved task records |
| Activity log | Bounded progress milestones |
| Request history | Previous task results and status check attempts |
| Provider response | Confirmed or explicitly unconfirmed state |

The UI follows system light/dark settings by default. The header appearance button cycles System, Light and Dark; only this non-sensitive choice is saved locally. Proxy values are masked by default and can be temporarily revealed. Clearing the form hides and clears the value. Switching away from the workbench window or hiding its tab automatically masks proxy details again. Task completion uses a neutral badge unless the provider explicitly confirms success; pending/manual outcomes use a warning badge. The UI supports keyboard navigation and adapts to narrow screens.

## Web configuration and behavior

- Open **Waiting links**, paste one URL per line and choose **Save waiting links**. The list is shared by this local workbench and survives closing the tab or restarting the service. Duplicate verification IDs keep their first position. An invalid line rejects the entire batch. Only canonical verification links are retained.
- Review each person's details and choose **Add to queue**. Admission removes the matching waiting link in the same database transaction. A submission error leaves it available for correction. Reopen **Waiting links** and select **Load first link** to continue after a reload. **Clear form** discards the current draft; **Remove first link** explicitly removes a saved waiting entry.
- `web.concurrency` controls the number of active tasks and defaults to 1.
- A task uses its `verificationId` as a unique key across restarts. Submitting the same ID selects the saved task. A finished task may be explicitly deleted and submitted again as a new task.
- Review waits and manually operated browsers may continue occupying a task slot.
- The web interface polls while tasks are active and stops polling when idle.
- **Saved jobs** retains creation times, results, recent activity and a request history in `<artifactsDir>/web-jobs.sqlite` (default `.runs/web-jobs.sqlite`). Form names, birth dates, full verification URLs and proxy credentials are not stored in this history or returned by the job history endpoints.
- Select a finished job and use **Check status** to read its existing verification once. This also works for failed jobs and after restarting the service; it does not open a browser, submit information or upload documents. Each check appears in the job's request history, preserving earlier results.
- HTTP 429 adds a local cooldown of at least 60 seconds, or the server's longer `Retry-After`. The button becomes available when the cooldown expires; no automatic API retry is scheduled. This is a minimum request spacing, not a promise that the provider's limit has expired.
- Task execution state and provider verification state are separate. HTTP failures preserve `httpStatus` and bounded provider codes. A JSON error response confirms `currentStep` only when its fields validate and `verificationId` matches the requested job; `stateConfirmed` and `stateCheckedAt` identify that observation. Responses without enough identity/state information retain diagnostic codes under `responseErrorIds` / `responseRejectionReasons` and remain unconfirmed. Full response bodies are never saved.
- If a check fails without a validated state, the UI marks the current verification state unconfirmed and shows the last confirmed response with its receipt time. `lastKnownStep` / `lastKnownAt` are historical context. `lastCheckedAt` records a check attempt, including failures. Provider error codes in a validated terminal response are displayed even when the HTTP status is 429; these responses are not automatically retried.
- One web service owns each history file. Invalid history prevents startup instead of silently discarding it. Stop the existing service before starting another against the same history.
- Jobs created before this feature are not automatically recoverable: older `.runs/<runId>.json` files do not contain the verification ID needed to reconstruct a job.

Interrupted jobs restore idle, not as automatically resumed submissions. Status checks are read-only. A stopped task may be resumable only while its original settings remain in memory.

## Interpreting outcomes

A completed task is not automatically a successful verification. A reported verified result without explicit provider confirmation is labeled as unconfirmed, including in history. Provider state is separate from execution state; an unavailable or unconfirmed response is not a positive eligibility decision. Respect rate limits and manual requirements, and stop if the provider rejects the request.

See [API](API.md) for the local HTTP contract and [Troubleshooting](TROUBLESHOOTING.md) for local errors.

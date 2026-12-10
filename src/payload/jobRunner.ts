/** Helpers for the self-calling job runner in src/instrumentation.ts. No imports: it loads at server start. */

/** How often the server asks itself to run due jobs (scheduled publishing). */
export const JOB_RUN_INTERVAL_MS = 30_000;

export function getJobRunUrl(port: string | undefined): string {
  return `http://127.0.0.1:${port || '3011'}/api/payload-jobs/run?queue=default&limit=10`;
}

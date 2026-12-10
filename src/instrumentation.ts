/**
 * Runs once when the Next.js server starts.
 *
 * - Refuses to start a production server without PAYLOAD_SECRET.
 * - Every 30 s, asks this same server to run due Payload jobs (scheduled
 *   publishing). Running them through a real request is what lets the
 *   publish hooks revalidate the cache; Payload's autoRun would publish
 *   without refreshing /nieuws. Assumes a single container.
 */
export async function register() {
  if (process.env['NEXT_RUNTIME'] !== 'nodejs') return;

  if (process.env.NODE_ENV === 'production' && !process.env['PAYLOAD_SECRET']) {
    // A thrown error here is only logged and `next start` keeps serving, so
    // stop the process outright.
    console.error(
      'PAYLOAD_SECRET ontbreekt. Stel een lange, willekeurige waarde in voordat de server start.',
    );
    process.exit(1);
  }

  const secret = process.env['CRON_SECRET'];
  if (!secret) {
    console.warn('CRON_SECRET ontbreekt: ingeplande publicaties worden niet uitgevoerd.');
    return;
  }

  const { getJobRunUrl, JOB_RUN_INTERVAL_MS } = await import('./payload/jobRunner');
  const url = getJobRunUrl(process.env['PORT']);

  // Not awaited: register() must finish before the server accepts requests.
  setInterval(() => {
    fetch(url, { headers: { authorization: `Bearer ${secret}` } }).catch(() => {});
  }, JOB_RUN_INTERVAL_MS).unref();
}

import { timingSafeEqual } from 'node:crypto';

type HeaderSource = { get(name: string): string | null } | null | undefined;

/**
 * The job runner endpoint (/api/payload-jobs/run) only runs for a request
 * that carries `Authorization: Bearer <CRON_SECRET>`. No secret configured
 * means nobody may run jobs.
 */
export function isCronRequestAuthorized(
  headers: HeaderSource,
  secret: string | undefined,
): boolean {
  if (!secret || !headers) return false;
  const given = Buffer.from(headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

import { getJobRunUrl, JOB_RUN_INTERVAL_MS } from '../jobRunner';
import { isCronRequestAuthorized } from '../jobs';

const headers = (authorization?: string) => ({
  get: (name: string) => (name === 'authorization' ? (authorization ?? null) : null),
});

describe('isCronRequestAuthorized', () => {
  it('accepts the correct bearer secret', () => {
    expect(isCronRequestAuthorized(headers('Bearer s3cret'), 's3cret')).toBe(true);
  });

  it('refuses a wrong, missing or malformed header', () => {
    expect(isCronRequestAuthorized(headers('Bearer nope'), 's3cret')).toBe(false);
    expect(isCronRequestAuthorized(headers('Bearer s3cret '), 's3cret')).toBe(false);
    expect(isCronRequestAuthorized(headers('s3cret'), 's3cret')).toBe(false);
    expect(isCronRequestAuthorized(headers('bearer s3cret'), 's3cret')).toBe(false);
    expect(isCronRequestAuthorized(headers(), 's3cret')).toBe(false);
  });

  it('refuses everything when no secret is configured', () => {
    expect(isCronRequestAuthorized(headers('Bearer undefined'), undefined)).toBe(false);
    expect(isCronRequestAuthorized(headers('Bearer '), '')).toBe(false);
    expect(isCronRequestAuthorized(headers(), undefined)).toBe(false);
  });

  it('refuses when there are no headers', () => {
    expect(isCronRequestAuthorized(null, 's3cret')).toBe(false);
    expect(isCronRequestAuthorized(undefined, 's3cret')).toBe(false);
  });
});

describe('jobRunner', () => {
  it('builds the local run url with a port or the default', () => {
    expect(getJobRunUrl('4000')).toBe(
      'http://127.0.0.1:4000/api/payload-jobs/run?queue=default&limit=10',
    );
    expect(getJobRunUrl(undefined)).toContain('127.0.0.1:3011');
  });

  it('polls at a sane interval', () => {
    expect(JOB_RUN_INTERVAL_MS).toBeGreaterThan(0);
  });
});

/**
 * Pure field validators. They return `true` or a Dutch message, the shape
 * Payload's `validate` expects, and do not import Payload at runtime.
 */

import { isSafeHref } from '@/lib/safe-url';

const length = (value: unknown) =>
  typeof value === 'string' ? value.trim().length : 0;

/** Required text between `min` and `max` characters. */
export const textLength =
  (min: number, max: number) =>
  (value: unknown): true | string => {
    const count = length(value);
    if (count === 0) return 'Dit veld is verplicht.';
    if (count < min) return `Gebruik minimaal ${min} tekens (nu ${count}).`;
    if (count > max) return `Gebruik maximaal ${max} tekens (nu ${count}).`;
    return true;
  };

/** Optional text: empty is fine, otherwise between `min` and `max` characters. */
export const optionalTextLength =
  (min: number, max: number) =>
  (value: unknown): true | string =>
    length(value) === 0 ? true : textLength(min, max)(value);

/**
 * Link targets allowed in a news post. Uses the same allowlist as the
 * rich-text renderer (see `@/lib/safe-url`), so a saved link always renders.
 */
export const isAllowedLinkUrl = isSafeHref;

export const LINK_URL_MESSAGE =
  'Gebruik een link die begint met https://, http://, mailto:, tel: of /.';

export const validateLinkUrl = (value: unknown): true | string =>
  isAllowedLinkUrl(value) ? true : LINK_URL_MESSAGE;

export const MIN_PASSWORD_LENGTH = 12;

/** Message when a new password is too short; null when it is fine or absent. */
export function getPasswordViolation(password: unknown): string | null {
  if (typeof password !== 'string' || password.length === 0) return null;
  return password.length < MIN_PASSWORD_LENGTH ?
      `Gebruik een wachtwoord van minimaal ${MIN_PASSWORD_LENGTH} tekens.`
    : null;
}

import type { Access, FieldAccess, Where } from 'payload';

import { isEindredacteurOrUp, type RoleUser } from './roles';

type StatusData = { _status?: string | null } | null | undefined;

/** Status the client asks for; the admin probes "can publish" with `_status: 'published'`. */
const wantsPublish = (data: unknown) => (data as StatusData)?._status === 'published';

/**
 * Public visitors see live posts only: published and the publication date
 * has passed. Editors see everything.
 */
export const canReadNieuws: Access = ({ req }) =>
  req.user
    ? true
    : {
        and: [
          { _status: { equals: 'published' } },
          { publishedAt: { less_than_equal: new Date().toISOString() } },
        ],
      };

/**
 * Auteurs may create and save drafts but never publish. The check runs on the
 * incoming data, which is also how the admin decides whether to show the
 * publish and schedule buttons.
 */
export const canCreateNieuws: Access = ({ req, data }) => {
  if (!req.user) return false;
  return isEindredacteurOrUp(req.user as RoleUser) || !wantsPublish(data);
};

export const canUpdateNieuws: Access = ({ req, data }) => {
  if (!req.user) return false;
  return isEindredacteurOrUp(req.user as RoleUser) || !wantsPublish(data);
};

const notLive: Where = { _status: { not_equals: 'published' } };

const neverPublished: Where = {
  or: [{ everPublished: { equals: false } }, { everPublished: { exists: false } }],
};

/**
 * Nobody deletes a live post (unpublish first). Eindredacteur and beheerder
 * may delete any other post; an auteur only their own never-published posts.
 */
export const canDeleteNieuws: Access = ({ req }) => {
  const user = req.user as RoleUser;
  if (!user) return false;
  if (isEindredacteurOrUp(user)) return notLive;
  return {
    and: [notLive, neverPublished, { createdBy: { equals: user.id } }],
  };
};

/** Slug is fixed for auteurs once the post has been published. */
export const canUpdateSlug: FieldAccess = ({ req, doc }) =>
  isEindredacteurOrUp(req.user as RoleUser) ||
  !(doc as { everPublished?: boolean | null } | undefined)?.everPublished;

/**
 * Message when a non-draft save by an auteur would change a live post. A
 * non-draft save on a published post either unpublishes it (`_status: 'draft'`)
 * or rewrites the live version in place; both need an eindredacteur.
 * Returns null when the save is allowed.
 */
export function getLivePostEditViolation({
  user,
  originalStatus,
  isDraftSave,
}: {
  user: RoleUser;
  originalStatus: string | null | undefined;
  isDraftSave: boolean;
}): string | null {
  if (isEindredacteurOrUp(user) || isDraftSave || originalStatus !== 'published') {
    return null;
  }
  return 'Alleen een eindredacteur kan een gepubliceerd bericht wijzigen of offline halen. Sla uw wijzigingen op als concept.';
}

export const PUBLISH_NEEDS_EINDREDACTEUR_MESSAGE =
  'Alleen een eindredacteur kan een bericht publiceren. Sla uw wijzigingen op als concept.';

/**
 * Status a save writes: the requested one, or the one it inherits (the
 * current document on update, the source post on duplicate).
 */
export function getResultingStatus(
  requested: string | null | undefined,
  inherited: string | null | undefined,
): string | null | undefined {
  return requested ?? inherited;
}

/**
 * True when a save by this user would publish while only an eindredacteur
 * may. Saves without a user come from trusted server code (seed scripts,
 * migrations) and are not checked here.
 */
export function isPublishByNonEditor(user: RoleUser, resultingStatus: unknown): boolean {
  return Boolean(user) && !isEindredacteurOrUp(user) && resultingStatus === 'published';
}


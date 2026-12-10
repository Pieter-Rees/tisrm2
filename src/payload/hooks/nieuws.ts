import {
  APIError,
  type CollectionBeforeChangeHook,
  type CollectionBeforeOperationHook,
  type PayloadRequest,
} from 'payload';

import {
  getLivePostEditViolation,
  getResultingStatus,
  isPublishByNonEditor,
  PUBLISH_NEEDS_EINDREDACTEUR_MESSAGE,
} from '../access/nieuws';
import { isEindredacteurOrUp, type RoleUser } from '../access/roles';

const DRAFT_SAVE_CONTEXT_KEY = 'nieuwsIsDraftSave';

/**
 * Only the operation knows whether this is a draft save (`?draft=true` or
 * `draft: true`); beforeChange does not. Pass it on through the request
 * context. Restoring a version with `draft: true` is a draft save too.
 */
export const rememberDraftSave: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if (operation === 'update' || operation === 'create' || operation === 'restoreVersion') {
    req.context[DRAFT_SAVE_CONTEXT_KEY] = Boolean((args as { draft?: boolean }).draft);
  }
  return args;
};

type NieuwsData = {
  id?: number | string;
  _status?: 'draft' | 'published' | null;
  publishedAt?: string | null;
  everPublished?: boolean | null;
  createdBy?: number | string | { id: number | string } | null;
};

/**
 * Status of the main (live) document. `originalDoc` comes from the latest
 * version, which is a draft when someone saved one over a live post, so it
 * cannot tell whether the post is live.
 */
async function getMainDocStatus(
  req: PayloadRequest,
  id: number | string | undefined,
): Promise<string | null | undefined> {
  if (id === undefined || id === null) return undefined;
  const doc = (await req.payload.findByID({
    collection: 'nieuws',
    id,
    draft: false,
    depth: 0,
    overrideAccess: true,
    disableErrors: true,
    select: { _status: true },
    req,
  })) as NieuwsData | null;
  return doc?._status;
}

/**
 * - Auteurs never publish: a create (also a duplicate of a live post) is
 *   saved as draft; an update that would publish is refused.
 * - Refuses non-draft saves by auteurs on a live post (unpublish or live
 *   edit), judged on the main document, not on the latest draft.
 * - Sets `publishedAt` on first publish when empty.
 * - Keeps `everPublished` true once the post has been live.
 * - Stamps `createdBy` on create.
 */
export const nieuwsBeforeChange: CollectionBeforeChangeHook = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  const next = data as NieuwsData;
  const user = req.user as RoleUser;
  // On create, originalDoc is the source post of a duplicate (or empty).
  const inherited = originalDoc as NieuwsData | undefined;
  const previous = operation === 'update' ? inherited : undefined;
  const isDraftSave = Boolean(req.context[DRAFT_SAVE_CONTEXT_KEY]);

  if (isPublishByNonEditor(user, getResultingStatus(next._status, inherited?._status))) {
    if (operation === 'create') {
      next._status = 'draft';
    } else {
      throw new APIError(PUBLISH_NEEDS_EINDREDACTEUR_MESSAGE, 403, null, true);
    }
  }

  if (operation === 'update' && user && !isEindredacteurOrUp(user) && !isDraftSave) {
    const mainStatus = await getMainDocStatus(req, previous?.id);
    const violation = getLivePostEditViolation({
      user,
      originalStatus: mainStatus === 'published' ? mainStatus : previous?._status,
      isDraftSave,
    });
    if (violation) throw new APIError(violation, 403, null, true);
  }

  const publishing = next._status === 'published';

  if (publishing && !next.publishedAt) {
    next.publishedAt = previous?.publishedAt ?? new Date().toISOString();
  }

  next.everPublished = Boolean(previous?.everPublished) || publishing;

  if (operation === 'create') {
    next.createdBy = req.user ? (req.user.id as number) : null;
  } else if (previous) {
    next.createdBy = previous.createdBy ?? null;
  }

  return data;
};

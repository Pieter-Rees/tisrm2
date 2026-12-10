import {
  APIError,
  type CollectionBeforeChangeHook,
  type CollectionBeforeDeleteHook,
} from 'payload';

import {
  getDeleteGebruikerViolation,
  getRoleChangeViolation,
} from '../access/gebruikers';
import type { Role, RoleUser } from '../access/roles';

type RoleDoc = { id?: number | string; role?: Role | null };

const countBeheerders = async (req: Parameters<CollectionBeforeChangeHook>[0]['req']) =>
  (
    await req.payload.count({
      collection: 'gebruikers',
      where: { role: { equals: 'beheerder' } },
      req,
    })
  ).totalDocs;

/**
 * - The first account on a fresh install becomes beheerder.
 * - Nobody changes their own role, and the last beheerder stays beheerder.
 */
export const gebruikerBeforeChange: CollectionBeforeChangeHook = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  const next = data as RoleDoc;

  if (operation === 'create') {
    const total = await req.payload.count({ collection: 'gebruikers', req });
    if (total.totalDocs === 0) next.role = 'beheerder';
    return data;
  }

  const previous = originalDoc as RoleDoc | undefined;
  if (!next.role || next.role === previous?.role) return data;

  const violation = getRoleChangeViolation({
    user: req.user as RoleUser,
    targetId: previous?.id,
    previousRole: previous?.role,
    nextRole: next.role,
    beheerderCount: previous?.role === 'beheerder' ? await countBeheerders(req) : 0,
  });
  if (violation) throw new APIError(violation, 403, null, true);

  return data;
};

export const gebruikerBeforeDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const doc = (await req.payload.findByID({
    collection: 'gebruikers',
    id,
    depth: 0,
    req,
  })) as RoleDoc;
  if (doc.role !== 'beheerder') return;

  const violation = getDeleteGebruikerViolation({
    role: doc.role,
    beheerderCount: await countBeheerders(req),
  });
  if (violation) throw new APIError(violation, 403, null, true);
};

import type { Access, FieldAccess } from 'payload';

import { isBeheerder, isSameUser, type Role, type RoleUser } from './roles';

/** Only a beheerder adds or removes accounts. The first account is created through Payload's own first-user screen. */
export const canCreateGebruiker: Access = ({ req }) => isBeheerder(req.user as RoleUser);

export const canDeleteGebruiker: Access = ({ req }) => isBeheerder(req.user as RoleUser);

/** Users edit their own account; a beheerder edits everyone. */
export const canUpdateGebruiker: Access = ({ req }) => {
  const user = req.user as RoleUser;
  if (!user) return false;
  if (isBeheerder(user)) return true;
  return { id: { equals: user.id } };
};

export const canReadGebruiker: Access = ({ req }) => Boolean(req.user);

/** Only a beheerder sets roles, and never their own. */
export const canUpdateRole: FieldAccess = ({ req, id }) => {
  const user = req.user as RoleUser;
  return isBeheerder(user) && !isSameUser(user, id);
};

/** Role on create: only a beheerder picks one (others get the default). */
export const canSetRoleOnCreate: FieldAccess = ({ req }) => isBeheerder(req.user as RoleUser);

export const LAST_BEHEERDER_MESSAGE =
  'Er moet minimaal één beheerder overblijven. Maak eerst iemand anders beheerder.';
export const OWN_ROLE_MESSAGE = 'U kunt uw eigen rol niet wijzigen.';

/**
 * Checks a role change on update. `beheerderCount` is the number of
 * beheerders before the change. Returns a message when the change is refused.
 */
export function getRoleChangeViolation({
  user,
  targetId,
  previousRole,
  nextRole,
  beheerderCount,
}: {
  user: RoleUser;
  targetId: unknown;
  previousRole: Role | null | undefined;
  nextRole: Role | null | undefined;
  beheerderCount: number;
}): string | null {
  if (!nextRole || nextRole === previousRole) return null;
  if (user && isSameUser(user, targetId)) return OWN_ROLE_MESSAGE;
  if (previousRole === 'beheerder' && beheerderCount <= 1) return LAST_BEHEERDER_MESSAGE;
  return null;
}

/** Deleting the last beheerder is refused. */
export function getDeleteGebruikerViolation({
  role,
  beheerderCount,
}: {
  role: Role | null | undefined;
  beheerderCount: number;
}): string | null {
  return role === 'beheerder' && beheerderCount <= 1 ? LAST_BEHEERDER_MESSAGE : null;
}

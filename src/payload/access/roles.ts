import type { Access, FieldAccess } from 'payload';

export const ROLES = ['auteur', 'eindredacteur', 'beheerder'] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  auteur: 'Auteur',
  eindredacteur: 'Eindredacteur',
  beheerder: 'Beheerder',
};

/** The part of a logged-in user these checks read. */
export type RoleUser = { id?: number | string; role?: Role | null } | null | undefined;

export const isBeheerder = (user: RoleUser): boolean => user?.role === 'beheerder';

export const isEindredacteurOrUp = (user: RoleUser): boolean =>
  user?.role === 'eindredacteur' || user?.role === 'beheerder';

export const isSameUser = (user: RoleUser, id: unknown): boolean =>
  user?.id !== undefined && id !== undefined && id !== null && String(user.id) === String(id);

export const anyone: Access = () => true;

export const loggedIn: Access = ({ req }) => Boolean(req.user);

export const eindredacteurOrUp: Access = ({ req }) => isEindredacteurOrUp(req.user as RoleUser);

export const beheerderOnly: Access = ({ req }) => isBeheerder(req.user as RoleUser);

export const loggedInField: FieldAccess = ({ req }) => Boolean(req.user);

export const eindredacteurOrUpField: FieldAccess = ({ req }) =>
  isEindredacteurOrUp(req.user as RoleUser);

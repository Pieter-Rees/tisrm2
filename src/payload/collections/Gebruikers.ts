import { APIError, type CollectionConfig } from 'payload';

import {
  canCreateGebruiker,
  canDeleteGebruiker,
  canReadGebruiker,
  canSetRoleOnCreate,
  canUpdateGebruiker,
  canUpdateRole,
} from '../access/gebruikers';
import { isBeheerder, ROLE_LABELS, ROLES, type RoleUser } from '../access/roles';
import { getPasswordViolation, textLength } from '../fields/validation';
import { gebruikerBeforeChange, gebruikerBeforeDelete } from '../hooks/gebruikers';

export const Gebruikers: CollectionConfig = {
  slug: 'gebruikers',
  typescript: { interface: 'Gebruiker' },
  labels: { singular: 'Gebruiker', plural: 'Gebruikers' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role'],
    group: 'Beheer',
    // Others reach their own account through the account menu.
    hidden: ({ user }) => !isBeheerder(user as RoleUser),
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    useAPIKey: false,
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
    },
  },
  access: {
    create: canCreateGebruiker,
    read: canReadGebruiker,
    update: canUpdateGebruiker,
    delete: canDeleteGebruiker,
    unlock: ({ req }) => isBeheerder(req.user as RoleUser),
  },
  hooks: {
    beforeOperation: [
      ({ args, operation }) => {
        if (operation === 'create' || operation === 'update' || operation === 'resetPassword') {
          const violation = getPasswordViolation(
            (args as { data?: { password?: unknown } }).data?.password,
          );
          if (violation) throw new APIError(violation, 400, null, true);
        }
        return args;
      },
    ],
    beforeChange: [gebruikerBeforeChange],
    beforeDelete: [gebruikerBeforeDelete],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Naam',
      required: true,
      validate: textLength(2, 80),
    },
    {
      name: 'role',
      type: 'select',
      label: 'Rol',
      required: true,
      defaultValue: 'auteur',
      saveToJWT: true,
      options: ROLES.map(value => ({ label: ROLE_LABELS[value], value })),
      access: {
        create: canSetRoleOnCreate,
        update: canUpdateRole,
      },
      admin: {
        description:
          'Auteur schrijft concepten. Eindredacteur publiceert en beheert categorieën. Beheerder beheert ook gebruikers.',
      },
    },
  ],
};

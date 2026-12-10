import {
  canCreateGebruiker,
  canDeleteGebruiker,
  canReadGebruiker,
  canSetRoleOnCreate,
  canUpdateGebruiker,
  canUpdateRole,
  getDeleteGebruikerViolation,
  getRoleChangeViolation,
  LAST_BEHEERDER_MESSAGE,
  OWN_ROLE_MESSAGE,
} from '../gebruikers';
import {
  canCreateNieuws,
  canDeleteNieuws,
  canReadNieuws,
  canUpdateNieuws,
  canUpdateSlug,
  getLivePostEditViolation,
} from '../nieuws';
import {
  beheerderOnly,
  eindredacteurOrUp,
  eindredacteurOrUpField,
  isBeheerder,
  isEindredacteurOrUp,
  isSameUser,
  loggedIn,
  loggedInField,
} from '../roles';
import type { Role, RoleUser } from '../roles';

/* eslint-disable @typescript-eslint/no-explicit-any */
const as = (role?: Role, id: number | string = 1): RoleUser => (role ? { id, role } : null);
const call = (fn: any, user: unknown, extra: Record<string, unknown> = {}) =>
  fn({ req: { user }, ...extra });

const auteur = as('auteur', 1);
const redacteur = as('eindredacteur', 2);
const beheerder = as('beheerder', 3);

describe('roles', () => {
  it('classifies roles', () => {
    expect(isBeheerder(beheerder)).toBe(true);
    expect(isBeheerder(redacteur as any)).toBe(false);
    expect(isEindredacteurOrUp(auteur as any)).toBe(false);
    expect(isEindredacteurOrUp(redacteur as any)).toBe(true);
    expect(isEindredacteurOrUp(beheerder as any)).toBe(true);
    expect(isEindredacteurOrUp(null)).toBe(false);
  });

  it('isSameUser compares ids as strings and refuses missing ids', () => {
    expect(isSameUser({ id: 1 }, '1')).toBe(true);
    expect(isSameUser({ id: 1 }, 2)).toBe(false);
    expect(isSameUser({ id: 1 }, undefined)).toBe(false);
    expect(isSameUser({ id: 1 }, null)).toBe(false);
    expect(isSameUser(null, 1)).toBe(false);
    expect(isSameUser({}, 1)).toBe(false);
  });

  it('access helpers', () => {
    expect(call(loggedIn, null)).toBe(false);
    expect(call(loggedIn, auteur)).toBe(true);
    expect(call(loggedInField, null)).toBe(false);
    expect(call(loggedInField, auteur)).toBe(true);
    expect(call(eindredacteurOrUp, auteur)).toBe(false);
    expect(call(eindredacteurOrUp, redacteur)).toBe(true);
    expect(call(eindredacteurOrUpField, auteur)).toBe(false);
    expect(call(eindredacteurOrUpField, beheerder)).toBe(true);
    expect(call(beheerderOnly, redacteur)).toBe(false);
    expect(call(beheerderOnly, beheerder)).toBe(true);
  });
});

describe('nieuws access', () => {
  it('anonymous reads only published posts whose publish date has passed; users read all', () => {
    jest.useFakeTimers({ now: new Date('2026-12-10T12:00:00.000Z') });
    try {
      expect(call(canReadNieuws, null)).toEqual({
        and: [
          { _status: { equals: 'published' } },
          { publishedAt: { less_than_equal: '2026-12-10T12:00:00.000Z' } },
        ],
      });
    } finally {
      jest.useRealTimers();
    }
    expect(call(canReadNieuws, auteur)).toBe(true);
  });

  it.each([
    ['create', canCreateNieuws],
    ['update', canUpdateNieuws],
  ])('%s: anonymous refused', (_n, fn) => {
    expect(call(fn, null, { data: { _status: 'draft' } })).toBe(false);
  });

  it.each([
    ['create', canCreateNieuws],
    ['update', canUpdateNieuws],
  ])('%s: auteur saves drafts but cannot publish', (_n, fn) => {
    expect(call(fn, auteur, { data: { _status: 'draft' } })).toBe(true);
    expect(call(fn, auteur, { data: {} })).toBe(true);
    expect(call(fn, auteur, { data: undefined })).toBe(true);
    expect(call(fn, auteur, { data: { _status: 'published' } })).toBe(false);
  });

  it.each([
    ['create', canCreateNieuws],
    ['update', canUpdateNieuws],
  ])('%s: eindredacteur and beheerder can publish', (_n, fn) => {
    expect(call(fn, redacteur, { data: { _status: 'published' } })).toBe(true);
    expect(call(fn, beheerder, { data: { _status: 'published' } })).toBe(true);
  });

  describe('delete', () => {
    it('anonymous cannot delete', () => {
      expect(call(canDeleteNieuws, null)).toBe(false);
    });

    it('eindredacteur may delete anything not live', () => {
      expect(call(canDeleteNieuws, redacteur)).toEqual({
        _status: { not_equals: 'published' },
      });
      expect(call(canDeleteNieuws, beheerder)).toEqual({
        _status: { not_equals: 'published' },
      });
    });

    it('auteur may delete only own, never-published, not-live posts', () => {
      const where = call(canDeleteNieuws, auteur) as { and: unknown[] };
      expect(where.and).toEqual(
        expect.arrayContaining([
          { _status: { not_equals: 'published' } },
          {
            or: [{ everPublished: { equals: false } }, { everPublished: { exists: false } }],
          },
          { createdBy: { equals: 1 } },
        ]),
      );
      expect(where.and).toHaveLength(3);
    });
  });

  describe('slug field update', () => {
    it('auteur may edit slug until first publish', () => {
      expect(call(canUpdateSlug, auteur, { doc: { everPublished: false } })).toBe(true);
      expect(call(canUpdateSlug, auteur, { doc: undefined })).toBe(true);
      expect(call(canUpdateSlug, auteur, { doc: { everPublished: true } })).toBe(false);
    });

    it('eindredacteur may always edit slug', () => {
      expect(call(canUpdateSlug, redacteur, { doc: { everPublished: true } })).toBe(true);
    });
  });

  describe('getLivePostEditViolation', () => {
    const base = { originalStatus: 'published', isDraftSave: false };
    it('blocks auteur non-draft saves on a live post', () => {
      expect(getLivePostEditViolation({ user: auteur, ...base })).toMatch(/eindredacteur/);
    });
    it('allows draft saves, non-live posts and editors', () => {
      expect(getLivePostEditViolation({ user: auteur, ...base, isDraftSave: true })).toBeNull();
      expect(
        getLivePostEditViolation({ user: auteur, ...base, originalStatus: 'draft' }),
      ).toBeNull();
      expect(getLivePostEditViolation({ user: redacteur, ...base })).toBeNull();
    });
  });
});

describe('gebruikers access', () => {
  it('create and delete: beheerder only', () => {
    for (const fn of [canCreateGebruiker, canDeleteGebruiker]) {
      expect(call(fn, beheerder)).toBe(true);
      expect(call(fn, redacteur)).toBe(false);
      expect(call(fn, auteur)).toBe(false);
      expect(call(fn, null)).toBe(false);
    }
  });

  it('update: self or beheerder', () => {
    expect(call(canUpdateGebruiker, null)).toBe(false);
    expect(call(canUpdateGebruiker, beheerder)).toBe(true);
    expect(call(canUpdateGebruiker, auteur)).toEqual({ id: { equals: 1 } });
    expect(call(canUpdateGebruiker, redacteur)).toEqual({ id: { equals: 2 } });
  });

  it('read: logged in only', () => {
    expect(call(canReadGebruiker, null)).toBe(false);
    expect(call(canReadGebruiker, auteur)).toBe(true);
  });

  it('role field update: beheerder, never on own account', () => {
    expect(call(canUpdateRole, beheerder, { id: 5 })).toBe(true);
    expect(call(canUpdateRole, beheerder, { id: 3 })).toBe(false);
    expect(call(canUpdateRole, redacteur, { id: 5 })).toBe(false);
    expect(call(canUpdateRole, auteur, { id: 1 })).toBe(false);
    expect(call(canUpdateRole, null, { id: 1 })).toBe(false);
  });

  it('role field on create: beheerder only', () => {
    expect(call(canSetRoleOnCreate, beheerder)).toBe(true);
    expect(call(canSetRoleOnCreate, redacteur)).toBe(false);
    expect(call(canSetRoleOnCreate, null)).toBe(false);
  });

  describe('getRoleChangeViolation', () => {
    const args = {
      user: beheerder as any,
      targetId: 9,
      previousRole: 'auteur' as const,
      nextRole: 'eindredacteur' as const,
      beheerderCount: 1,
    };
    it('allows a normal change and no-ops', () => {
      expect(getRoleChangeViolation(args)).toBeNull();
      expect(getRoleChangeViolation({ ...args, nextRole: 'auteur' })).toBeNull();
      expect(getRoleChangeViolation({ ...args, nextRole: null })).toBeNull();
    });
    it('refuses changing your own role', () => {
      expect(getRoleChangeViolation({ ...args, targetId: 3 })).toBe(OWN_ROLE_MESSAGE);
    });
    it('refuses demoting the last beheerder', () => {
      expect(
        getRoleChangeViolation({ ...args, previousRole: 'beheerder', beheerderCount: 1 }),
      ).toBe(LAST_BEHEERDER_MESSAGE);
      expect(
        getRoleChangeViolation({ ...args, previousRole: 'beheerder', beheerderCount: 2 }),
      ).toBeNull();
    });
  });

  it('getDeleteGebruikerViolation protects the last beheerder', () => {
    expect(getDeleteGebruikerViolation({ role: 'beheerder', beheerderCount: 1 })).toBe(
      LAST_BEHEERDER_MESSAGE,
    );
    expect(getDeleteGebruikerViolation({ role: 'beheerder', beheerderCount: 2 })).toBeNull();
    expect(getDeleteGebruikerViolation({ role: 'auteur', beheerderCount: 1 })).toBeNull();
  });
});

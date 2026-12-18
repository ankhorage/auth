import type { AuthResult, AuthSession } from '@ankhorage/contracts/auth';
import type { LocalStoreResult, ProtectedStorePort } from '@ankhorage/store';
import { expect, test } from 'bun:test';

import type {
  CreateProtectedClientSessionLifecycle,
  ProtectedClientSessionLifecycleDependencies,
  ProtectedClientSessionRestoreResult,
} from '../../../index.js';

const STORAGE_KEY = 'session';
const OK: LocalStoreResult = { ok: true, data: undefined };

/*** Create a test-only protected store whose access can be denied or cancelled like a local authentication prompt. */
const createStore = (
  authentication: ProtectedStorePort['protection']['authentication'],
  access: { current: 'granted' | 'cancelled' | 'invalidated' },
): ProtectedStorePort & { readonly values: Map<string, string> } => {
  const values = new Map<string, string>();
  return {
    values,
    protection: { atRest: 'platform-protected', authentication },
    read: (key) =>
      access.current === 'granted'
        ? { ok: true, data: values.get(key) }
        : { ok: false, error: { code: 'read_failed', message: access.current } },
    write: (key, value) => {
      values.set(key, value);
      return OK;
    },
    remove: (key) => {
      values.delete(key);
      return OK;
    },
  };
};

/*** Create a test-only lifecycle that follows the documented contract semantics over fake provider behavior. */
const createFixture: CreateProtectedClientSessionLifecycle = ({ auth, store }) => ({
  optIn: async ({ accountId }) => {
    if (store.protection.authentication !== 'required') return { status: 'protection_unsatisfied' };
    const current = await auth.getSession();
    if (!current.ok || !current.data) return { status: 'not_authenticated' };
    if (current.data.user.id !== accountId) return { status: 'account_mismatch' };
    await store.write(STORAGE_KEY, accountId);
    return { status: 'enabled' };
  },
  restore: async ({ interaction }) => {
    if (interaction === 'background') return { status: 'interaction_required' };
    const stored = await store.read(STORAGE_KEY);
    if (!stored.ok) {
      return { status: stored.error.message === 'cancelled' ? 'cancelled' : 'access_unavailable' };
    }
    if (stored.data === undefined) return { status: 'not_enabled' };
    const refreshed = await auth.refreshSession();
    if (!refreshed.ok) return { status: 'rejected', error: refreshed.error };
    if (!refreshed.data) return { status: 'access_unavailable' };
    return { status: 'restored', user: refreshed.data.user };
  },
  suspend: () => Promise.resolve({ status: 'suspended' }),
  clear: async () => {
    await store.remove(STORAGE_KEY);
    return { status: 'cleared' };
  },
});

const SESSION: AuthSession = { accessToken: 'secret-access', user: { id: 'user-a' } };

/*** Build provider fixtures with only the AuthPort operations the lifecycle uses. */
const createDependencies = (
  store: ProtectedStorePort,
  refresh: AuthResult<AuthSession | null> = { ok: true, data: SESSION },
): ProtectedClientSessionLifecycleDependencies => ({
  store,
  auth: {
    getSession: () => Promise.resolve({ ok: true, data: SESSION }),
    refreshSession: () => Promise.resolve(refresh),
  } as unknown as ProtectedClientSessionLifecycleDependencies['auth'],
});

test('opts in only for the authenticated matching account and a store requiring authentication', async () => {
  const access = { current: 'granted' } as const;
  const lifecycle = createFixture(createDependencies(createStore('required', { ...access })));

  expect(await lifecycle.optIn({ accountId: 'user-b' })).toEqual({ status: 'account_mismatch' });
  expect(await lifecycle.optIn({ accountId: 'user-a' })).toEqual({ status: 'enabled' });

  const unprotected = createStore('not-required', { ...access });
  expect(
    await createFixture(createDependencies(unprotected)).optIn({ accountId: 'user-a' }),
  ).toEqual({ status: 'protection_unsatisfied' });
  expect(unprotected.values.size).toBe(0);
});

test('restores through the provider, exposes no credential, and never prompts in the background', async () => {
  const store = createStore('required', { current: 'granted' });
  const lifecycle = createFixture(createDependencies(store));
  await lifecycle.optIn({ accountId: 'user-a' });

  const restored = await lifecycle.restore({ interaction: 'foreground' });
  expect(restored).toEqual<ProtectedClientSessionRestoreResult>({
    status: 'restored',
    user: SESSION.user,
  });
  expect(JSON.stringify(restored)).not.toContain('secret-access');
  expect(await lifecycle.restore({ interaction: 'background' })).toEqual({
    status: 'interaction_required',
  });
});

test('fails closed when access is missing, cancelled, invalidated, or the provider rejects', async () => {
  const access: { current: 'granted' | 'cancelled' | 'invalidated' } = { current: 'granted' };
  const store = createStore('required', access);
  const empty = createFixture(createDependencies(store));
  expect(await empty.restore({ interaction: 'foreground' })).toEqual({ status: 'not_enabled' });

  await empty.optIn({ accountId: 'user-a' });
  access.current = 'cancelled';
  expect(await empty.restore({ interaction: 'foreground' })).toEqual({ status: 'cancelled' });
  access.current = 'invalidated';
  expect(await empty.restore({ interaction: 'foreground' })).toEqual({
    status: 'access_unavailable',
  });

  access.current = 'granted';
  const error = { code: 'revoked', message: 'session revoked' };
  const rejected = createFixture(createDependencies(store, { ok: false, error }));
  expect(await rejected.restore({ interaction: 'foreground' })).toEqual({
    status: 'rejected',
    error,
  });
});

test('suspend keeps the persisted credential while clear removes it', async () => {
  const store = createStore('required', { current: 'granted' });
  const lifecycle = createFixture(createDependencies(store));
  await lifecycle.optIn({ accountId: 'user-a' });

  expect(await lifecycle.suspend()).toEqual({ status: 'suspended' });
  expect(store.values.has(STORAGE_KEY)).toBe(true);
  expect(await lifecycle.clear({ reason: 'account_switch' })).toEqual({ status: 'cleared' });
  expect(store.values.has(STORAGE_KEY)).toBe(false);
  expect(await lifecycle.restore({ interaction: 'foreground' })).toEqual({
    status: 'not_enabled',
  });
});

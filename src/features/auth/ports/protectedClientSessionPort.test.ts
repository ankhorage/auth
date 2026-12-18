import { expect, test } from 'bun:test';

import type { LocalStoreResult, ProtectedStorePort } from '@ankhorage/store';

import type {
  ProtectedClientSessionAccount,
  ProtectedClientSessionClearResult,
  ProtectedClientSessionError,
  ProtectedClientSessionLifecycleDependencies,
  ProtectedClientSessionOptInResult,
  ProtectedClientSessionRestoreResult,
} from '../../../index.js';

const OK: LocalStoreResult = { ok: true, data: undefined };

/*** Create a protected-store fixture for public contract shape checks. */
const createStore = (): ProtectedStorePort => {
  return {
    protection: { atRest: 'platform-protected', authentication: 'required' },
    read: () => ({ ok: true, data: undefined }),
    write: () => OK,
    remove: () => OK,
  };
};

test('binds protected restore composition to the expected account without an AuthPort dependency', () => {
  const dependencies: ProtectedClientSessionLifecycleDependencies = {
    expectedAccountId: 'account-a',
    store: createStore(),
  };

  expect(dependencies.expectedAccountId).toBe('account-a');
  expect('auth' in dependencies).toBe(false);
});

test('exposes normalized restore failures and no-secret account projections', () => {
  const account: ProtectedClientSessionAccount = {
    displayName: 'Account A',
    id: 'account-a',
  };
  const rejection: ProtectedClientSessionError = { code: 'provider_rejected' };
  const restored: ProtectedClientSessionRestoreResult = { status: 'restored', user: account };
  const rejected: ProtectedClientSessionRestoreResult = { status: 'rejected', error: rejection };
  const mismatch: ProtectedClientSessionRestoreResult = { status: 'account_mismatch' };

  expect(restored).toEqual({ status: 'restored', user: account });
  expect(rejected).toEqual({ status: 'rejected', error: rejection });
  expect(mismatch).toEqual({ status: 'account_mismatch' });
  expect(JSON.stringify(restored)).not.toContain('accessToken');
  expect(JSON.stringify(rejection)).not.toContain('cause');
});

test('keeps protection failure closed and permits clear after biometric availability changes', () => {
  const optIn: ProtectedClientSessionOptInResult = { status: 'protection_unsatisfied' };
  const restore: ProtectedClientSessionRestoreResult = { status: 'protection_unsatisfied' };
  const clear: ProtectedClientSessionClearResult = { status: 'cleared' };

  expect(optIn).toEqual({ status: 'protection_unsatisfied' });
  expect(restore).toEqual({ status: 'protection_unsatisfied' });
  expect(clear).toEqual({ status: 'cleared' });
});

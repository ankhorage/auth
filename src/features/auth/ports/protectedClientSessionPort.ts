import type { AuthAdapterError, AuthUser } from '@ankhorage/contracts/auth';
import type { ProtectedStorePort } from '@ankhorage/store';

import type { AuthPort } from './authPort.js';

/*** Select whether a restore may present local authentication to the user. A background restore must never prompt and reports interaction_required instead. */
export type ProtectedClientSessionInteraction = 'foreground' | 'background';

/*** Name why protected persisted credentials are cleared. Clearing never revokes the server session; use the existing sign-out operation for that. */
export type ProtectedClientSessionClearReason = 'disabled' | 'sign_out' | 'account_switch';

/*** Identify the authenticated account for which protected persistence is requested. */
export interface ProtectedClientSessionOptInInput {
  readonly accountId: string;
}

/*** Select how a restore may interact with the user. */
export interface ProtectedClientSessionRestoreInput {
  readonly interaction: ProtectedClientSessionInteraction;
}

/*** State the reason credentials are cleared so the owner can handle account switches distinctly. */
export interface ProtectedClientSessionClearInput {
  readonly reason: ProtectedClientSessionClearReason;
}

/*** Describe the opt-in outcome. Only enabled means a credential is now persisted; every other status leaves nothing persisted and the current session untouched. */
export type ProtectedClientSessionOptInResult =
  | { readonly status: 'enabled' }
  | { readonly status: 'not_authenticated' }
  | { readonly status: 'account_mismatch' }
  | { readonly status: 'protection_unsatisfied' }
  | { readonly status: 'cancelled' }
  | { readonly status: 'failed'; readonly error: AuthAdapterError };

/*** Describe the restore outcome. Only restored is an authenticated session, and it exposes the account but never a token or cookie. Every other status fails closed and leaves ordinary sign-in available. */
export type ProtectedClientSessionRestoreResult =
  | { readonly status: 'restored'; readonly user: AuthUser }
  | { readonly status: 'not_enabled' }
  | { readonly status: 'access_unavailable' }
  | { readonly status: 'interaction_required' }
  | { readonly status: 'cancelled' }
  | { readonly status: 'rejected'; readonly error: AuthAdapterError }
  | { readonly status: 'failed'; readonly error: AuthAdapterError };

/*** Describe the suspend outcome. */
export type ProtectedClientSessionSuspendResult =
  | { readonly status: 'suspended' }
  | { readonly status: 'failed'; readonly error: AuthAdapterError };

/*** Describe the clear outcome. Cleared also covers nothing having been persisted. */
export type ProtectedClientSessionClearResult =
  { readonly status: 'cleared' } | { readonly status: 'failed'; readonly error: AuthAdapterError };

/***
 * Define the optional, provider-neutral protected client-session lifecycle.
 *
 * This is a companion to AuthPort, not a replacement, a server session persistence port, or a
 * binding capability. A provider owner implements it over the host's protected store and its own
 * AuthPort. The contract never carries passwords, raw biometric material, tokens, or cookies, and
 * a local authentication success alone is never a backend login.
 *
 * - optIn persists a credential only for the already authenticated account that matches accountId.
 * - restore reads the protected credential and validates or refreshes it through the actual provider.
 * - suspend drops local access and cached state without revoking the server session or the persisted credential.
 * - clear removes the protected persisted credential on disable, logout, or account switch.
 *
 * Missing, invalidated, cancelled, or unavailable access is not a restored session. Provider
 * failure, expiry, or revocation fails closed. Persisted credentials are never moved to an ordinary store.
 */
export interface ProtectedClientSessionLifecyclePort {
  optIn(input: ProtectedClientSessionOptInInput): Promise<ProtectedClientSessionOptInResult>;
  restore(input: ProtectedClientSessionRestoreInput): Promise<ProtectedClientSessionRestoreResult>;
  suspend(): Promise<ProtectedClientSessionSuspendResult>;
  clear(input: ProtectedClientSessionClearInput): Promise<ProtectedClientSessionClearResult>;
}

/*** Supply the provider's AuthPort and the host's account, app, and namespace scoped protected store. The store must declare protection.authentication as required; otherwise operations report protection_unsatisfied and never fall back to ordinary storage. */
export interface ProtectedClientSessionLifecycleDependencies {
  readonly auth: AuthPort;
  readonly store: ProtectedStorePort;
}

/*** Compose a provider's lifecycle implementation from host-supplied dependencies. */
export type CreateProtectedClientSessionLifecycle = (
  dependencies: ProtectedClientSessionLifecycleDependencies,
) => ProtectedClientSessionLifecyclePort;

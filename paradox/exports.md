# Public API

## AuthorizationAttempt

Kind: `type`
Module: `src/features/auth/ports/persistencePort.ts`
Source: `src/features/auth/ports/persistencePort.ts:72:1`

Represent short-lived callback state encrypted by the host and bound to one browser session.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| attemptId | property | `string` | yes |  |
| encryptedPayload | property | `EncryptedPayload` | yes |  |
| expiresAt | property | `number` | yes |  |
| sessionId | property | `string` | yes |  |

## AuthorizationAttemptPersistencePort

Kind: `type`
Module: `src/features/auth/ports/persistencePort.ts`
Source: `src/features/auth/ports/persistencePort.ts:94:1`

Define host-supplied one-time authorization-attempt persistence for OAuth callback replay and CSRF protection.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| consume | method | `(input: { readonly attemptId: string; readonly now: number; readonly sessionId: string; }) => Promise<ConsumeAuthorizationAttemptResult>` | yes |  |
| create | method | `(attempt: AuthorizationAttempt) => Promise<CreateAuthorizationAttemptResult>` | yes |  |

## AuthPort

Kind: `type`
Module: `src/features/auth/ports/authPort.ts`
Source: `src/features/auth/ports/authPort.ts:17:1`

Define the provider-neutral executable authentication boundary.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| completeAuthorization | method | `(input: CompleteOAuthAuthorizationInput) => Promise<AuthOAuthCompletionResult>` | yes |  |
| getSession | method | `() => Promise<AuthResult<AuthSession \| null>>` | yes |  |
| refreshSession | method | `() => Promise<AuthResult<AuthSession \| null>>` | yes |  |
| requestPasswordReset | method | `(input: PasswordResetInput) => Promise<AuthResult>` | yes |  |
| signIn | method | `(input: SignInInput) => Promise<AuthResult<AuthSession>>` | yes |  |
| signOut | method | `(input?: SignOutInput) => Promise<AuthResult>` | yes |  |
| signUp | method | `(input: SignUpInput) => Promise<AuthResult<AuthSession \| AuthUser>>` | yes |  |
| startAuthorization | method | `(input: StartOAuthAuthorizationInput) => Promise<AuthOAuthStartResult>` | yes |  |
| verifyOtp | method | `(input: VerifyOtpInput) => Promise<AuthResult<AuthSession>>` | yes |  |

## CAPABILITIES

Kind: `value`
Module: `src/capabilities/index.ts`
Source: `src/capabilities/index.ts:20:14`

Define the provider-neutral authentication operations published by this package.

## ConsumeAuthorizationAttemptResult

Kind: `unknown`
Module: `src/features/auth/ports/persistencePort.ts`
Source: `src/features/auth/ports/persistencePort.ts:86:1`

Describe the result of atomically consuming a callback-bound authorization attempt.

## CreateAuthorizationAttemptResult

Kind: `unknown`
Module: `src/features/auth/ports/persistencePort.ts`
Source: `src/features/auth/ports/persistencePort.ts:80:1`

Describe the result of creating a new one-time authorization attempt.

## CreateProtectedClientSessionLifecycle

Kind: `unknown`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:103:1`

Compose a provider's lifecycle from its private paired AuthPort session context and host-supplied protected store. A provider-specific constructor owns that private context; callers must not inject an independently created AuthPort.

## CreateSessionResult

Kind: `unknown`
Module: `src/features/auth/ports/persistencePort.ts`
Source: `src/features/auth/ports/persistencePort.ts:22:1`

Describe the result of storing a new opaque session identifier.

## DurableSession

Kind: `type`
Module: `src/features/auth/ports/persistencePort.ts`
Source: `src/features/auth/ports/persistencePort.ts:13:1`

Represent a durable server-side session whose identifier carries no claims or credentials.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| createdAt | property | `number` | yes |  |
| encryptedPayload | property | `EncryptedPayload` | yes |  |
| expiresAt | property | `number` | yes |  |
| sessionId | property | `string` | yes |  |
| subject | property | `SessionSubject` | yes |  |

## EncryptedPayload

Kind: `type`
Module: `src/features/auth/ports/persistencePort.ts`
Source: `src/features/auth/ports/persistencePort.ts:8:1`

Persist an opaque encrypted value without interpreting, decrypting, or exposing its contents.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| ciphertext | property | `string` | yes |  |

## ProtectedClientSessionAccount

Kind: `type`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:25:1`

Project the restored account without provider metadata, credentials, cookies, or tokens. Providers must construct this value from their private session context rather than return a provider response.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| avatarUrl | property | `string \| undefined` | no |  |
| displayName | property | `string \| undefined` | no |  |
| email | property | `string \| undefined` | no |  |
| id | property | `string` | yes |  |
| phone | property | `string \| undefined` | no |  |
| username | property | `string \| undefined` | no |  |

## ProtectedClientSessionClearInput

Kind: `type`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:20:1`

State the reason credentials are cleared so the owner can handle account switches distinctly.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| reason | property | `ProtectedClientSessionClearReason` | yes |  |

## ProtectedClientSessionClearReason

Kind: `unknown`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:7:1`

Name why protected persisted credentials are cleared. Clearing never revokes the server session; use the existing sign-out operation for that.

## ProtectedClientSessionClearResult

Kind: `unknown`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:69:1`

Describe the clear outcome. Cleared also covers nothing having been persisted. A lifecycle attempts removal even when biometric support or protected access is no longer available.

## ProtectedClientSessionError

Kind: `type`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:38:1`

Report a credential-free normalized lifecycle failure.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| code | property | `ProtectedClientSessionErrorCode` | yes |  |

## ProtectedClientSessionErrorCode

Kind: `unknown`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:35:1`

Classify a lifecycle failure without exposing a provider error, raw message, response, cause, credential, or cookie.

## ProtectedClientSessionInteraction

Kind: `unknown`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:4:1`

Select whether a restore may present local authentication to the user. A background restore must never prompt and reports interaction_required instead.

## ProtectedClientSessionLifecycleDependencies

Kind: `type`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:97:1`

Supply the expected account and the host's account, app, and namespace scoped protected store. The store must declare protection.authentication as required for opt-in and restore; otherwise those operations report protection_unsatisfied and never fall back to ordinary storage.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| expectedAccountId | property | `string` | yes |  |
| store | property | `ProtectedStorePort` | yes |  |

## ProtectedClientSessionLifecyclePort

Kind: `type`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:89:1`

Define the optional, provider-neutral protected client-session lifecycle.

This is a companion to AuthPort, not a replacement, a server session persistence port, or a
binding capability. A provider owner implements it over the host's protected store and the same
private session context as its AuthPort. The contract never carries passwords, raw biometric
material, tokens, or cookies, and a local authentication success alone is never a backend login.

- optIn persists a credential only for the already authenticated account that matches accountId.
- restore reads the protected credential and validates or refreshes it through the actual provider for the expected account.
- suspend drops local access and cached state without revoking the server session or the persisted credential.
- clear removes the protected persisted credential on disable, logout, or account switch.

Missing, invalidated, cancelled, or unavailable access is not a restored session. Provider
failure, expiry, or revocation fails closed. Persisted credentials are never moved to an ordinary store.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| clear | method | `(input: ProtectedClientSessionClearInput) => Promise<ProtectedClientSessionClearResult>` | yes |  |
| optIn | method | `(input: ProtectedClientSessionOptInInput) => Promise<ProtectedClientSessionOptInResult>` | yes |  |
| restore | method | `(input: ProtectedClientSessionRestoreInput) => Promise<ProtectedClientSessionRestoreResult>` | yes |  |
| suspend | method | `() => Promise<ProtectedClientSessionSuspendResult>` | yes |  |

## ProtectedClientSessionOptInInput

Kind: `type`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:10:1`

Identify the authenticated account for which protected persistence is requested.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| accountId | property | `string` | yes |  |

## ProtectedClientSessionOptInResult

Kind: `unknown`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:43:1`

Describe the opt-in outcome. Only enabled means a credential is now persisted; every other status leaves nothing persisted and the current session untouched.

## ProtectedClientSessionRestoreInput

Kind: `type`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:15:1`

Select how a restore may interact with the user.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| interaction | property | `ProtectedClientSessionInteraction` | yes |  |

## ProtectedClientSessionRestoreResult

Kind: `unknown`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:52:1`

Describe the restore outcome. Only restored is an authenticated session, and it exposes the no-secret account projection but never metadata, a token, or a cookie. Every other status fails closed and leaves ordinary sign-in available.

## ProtectedClientSessionSuspendResult

Kind: `unknown`
Module: `src/features/auth/ports/protectedClientSessionPort.ts`
Source: `src/features/auth/ports/protectedClientSessionPort.ts:64:1`

Describe the suspend outcome.

## ReadSessionResult

Kind: `unknown`
Module: `src/features/auth/ports/persistencePort.ts`
Source: `src/features/auth/ports/persistencePort.ts:28:1`

Describe the result of resolving a session without treating an inactive session as authenticated.

## RevokeSessionResult

Kind: `unknown`
Module: `src/features/auth/ports/persistencePort.ts`
Source: `src/features/auth/ports/persistencePort.ts:36:1`

Describe the result of revoking a session for its exact user and tenant boundary.

## RotateSessionResult

Kind: `unknown`
Module: `src/features/auth/ports/persistencePort.ts`
Source: `src/features/auth/ports/persistencePort.ts:45:1`

Describe the result of atomically replacing one session identifier with another.

## ServerCallerAuthenticationFailure

Kind: `unknown`
Module: `src/features/auth/ports/serverCallerAuthenticationPort.ts`
Source: `src/features/auth/ports/serverCallerAuthenticationPort.ts:13:1`

Describe an explicit failed server authentication outcome without disclosing credential material.

## ServerCallerAuthenticationInput

Kind: `type`
Module: `src/features/auth/ports/serverCallerAuthenticationPort.ts`
Source: `src/features/auth/ports/serverCallerAuthenticationPort.ts:2:1`

Describe opaque credential material extracted by a server transport without coupling verification to that transport.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| credential | property | `string \| undefined` | no |  |

## ServerCallerAuthenticationPort

Kind: `type`
Module: `src/features/auth/ports/serverCallerAuthenticationPort.ts`
Source: `src/features/auth/ports/serverCallerAuthenticationPort.ts:25:1`

Define the provider-neutral boundary that verifies transport-supplied credentials for a server host.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| authenticateCaller | method | `(input: ServerCallerAuthenticationInput) => Promise<ServerCallerAuthenticationResult>` | yes |  |

## ServerCallerAuthenticationResult

Kind: `unknown`
Module: `src/features/auth/ports/serverCallerAuthenticationPort.ts`
Source: `src/features/auth/ports/serverCallerAuthenticationPort.ts:20:1`

Describe the trusted result of asking a provider to authenticate one server caller.

## SessionPersistencePort

Kind: `type`
Module: `src/features/auth/ports/persistencePort.ts`
Source: `src/features/auth/ports/persistencePort.ts:55:1`

Define host-supplied durable session storage; rotation commits replacement creation and prior-session revocation together.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| create | method | `(session: DurableSession) => Promise<CreateSessionResult>` | yes |  |
| read | method | `(sessionId: string, now: number) => Promise<ReadSessionResult>` | yes |  |
| revoke | method | `(input: { readonly now: number; readonly sessionId: string; readonly subject: SessionSubject; }) => Promise<RevokeSessionResult>` | yes |  |
| rotate | method | `(input: { readonly now: number; readonly replacedSessionId: string; readonly replacement: DurableSession; readonly subject: SessionSubject; }) => Promise<RotateSessionResult>` | yes |  |

## SessionSubject

Kind: `type`
Module: `src/features/auth/ports/persistencePort.ts`
Source: `src/features/auth/ports/persistencePort.ts:2:1`

Identify a principal whose sessions must remain isolated from every other user and tenant.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| tenantId | property | `string \| undefined` | no |  |
| userId | property | `string` | yes |  |

## VerifiedCaller

Kind: `type`
Module: `src/features/auth/ports/serverCallerAuthenticationPort.ts`
Source: `src/features/auth/ports/serverCallerAuthenticationPort.ts:7:1`

Represent the identity and normalized claims that a provider has verified for a server caller.

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| claims | property | `Readonly<Record<string, string \| number \| boolean \| null>> \| undefined` | no |  |
| id | property | `string` | yes |  |

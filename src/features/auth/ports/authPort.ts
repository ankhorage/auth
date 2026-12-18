import type {
  AuthOAuthCompletionResult,
  AuthOAuthStartResult,
  AuthResult,
  AuthSession,
  AuthUser,
  CompleteOAuthAuthorizationInput,
  PasswordResetInput,
  SignInInput,
  SignOutInput,
  SignUpInput,
  StartOAuthAuthorizationInput,
  VerifyOtpInput,
} from '@ankhorage/contracts/auth';

/*** Define the provider-neutral executable authentication boundary. */
export interface AuthPort {
  completeAuthorization(input: CompleteOAuthAuthorizationInput): Promise<AuthOAuthCompletionResult>;
  getSession(): Promise<AuthResult<AuthSession | null>>;
  refreshSession(): Promise<AuthResult<AuthSession | null>>;
  requestPasswordReset(input: PasswordResetInput): Promise<AuthResult>;
  signIn(input: SignInInput): Promise<AuthResult<AuthSession>>;
  signOut(input?: SignOutInput): Promise<AuthResult>;
  signUp(input: SignUpInput): Promise<AuthResult<AuthSession | AuthUser>>;
  startAuthorization(input: StartOAuthAuthorizationInput): Promise<AuthOAuthStartResult>;
  verifyOtp(input: VerifyOtpInput): Promise<AuthResult<AuthSession>>;
}

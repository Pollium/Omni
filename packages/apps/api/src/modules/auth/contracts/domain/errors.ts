import { defineErrors } from '@pollium/readable-contracts/errors';
import { AuthErrors, OAuthErrors } from '@omni/contracts/auth/errors';

export const AuthError = defineErrors(AuthErrors);
export const OAuthError = defineErrors(OAuthErrors);

import type { TokenResponseTokenType } from './tokenResponseTokenType';

export interface TokenResponse {
  /** JWT RS256 con claims `sub`, `roles`, `aud`, `iss`, `iat`, `exp` y `token_version`. */
  access_token: string;
  /** Segundos hasta la expiracion. */
  expires_in: number;
  token_type: TokenResponseTokenType;
}

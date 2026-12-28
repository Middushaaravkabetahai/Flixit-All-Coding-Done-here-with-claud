export type RecoveryLink = { access_token: string; refresh_token: string } | { error: string };

/** Reads the tokens, or the failure, out of a Supabase password-reset link. */
export function recoveryTokensFrom(url: string): RecoveryLink {
  const params = new URLSearchParams(url.split('#')[1] ?? '');
  const access_token = params.get('access_token');
  const refresh_token = params.get('refresh_token');
  if (access_token && refresh_token) return { access_token, refresh_token };
  return { error: 'That reset link has expired or was already used. Ask for a new one.' };
}

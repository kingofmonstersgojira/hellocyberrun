export function loginHref(returnTo: string): string {
  return `/auth/login?returnTo=${encodeURIComponent(returnTo)}`;
}

/** Opens Auth0 on the signup screen when the connection supports it. */
export function signupHref(returnTo: string): string {
  return `/auth/login?screen_hint=signup&returnTo=${encodeURIComponent(returnTo)}`;
}

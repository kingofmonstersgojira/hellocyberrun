export function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing environment variable ${name}`);
  }
  return value;
}

/** Auth0 v4 wants a host. The issuer URL stays in AUTH0_ISSUER_BASE_URL. */
export function domainFromIssuer(issuer: string): string {
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(issuer)
    ? issuer
    : `https://${issuer}`;

  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    throw new Error("AUTH0_ISSUER_BASE_URL must be a valid issuer URL");
  }

  if (!url.hostname || url.username || url.password) {
    throw new Error("AUTH0_ISSUER_BASE_URL must be a valid issuer URL");
  }

  return url.host;
}

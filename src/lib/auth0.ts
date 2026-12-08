import { Auth0Client } from "@auth0/nextjs-auth0/server";
import { domainFromIssuer, requiredEnv } from "@/lib/env";

let client: Auth0Client | undefined;

/** Prefer AUTH0_ISSUER_BASE_URL; fall back to Marketplace AUTH0_DOMAIN. */
function auth0Issuer(): string {
  const issuer = process.env.AUTH0_ISSUER_BASE_URL?.trim();
  if (issuer) return issuer;
  const domain = process.env.AUTH0_DOMAIN?.trim();
  if (domain) {
    return domain.startsWith("http") ? domain : `https://${domain}`;
  }
  throw new Error("Missing AUTH0_ISSUER_BASE_URL (or AUTH0_DOMAIN)");
}

export function getAuth0(): Auth0Client {
  if (!client) {
    client = new Auth0Client({
      domain: domainFromIssuer(auth0Issuer()),
      clientId: requiredEnv("AUTH0_CLIENT_ID"),
      clientSecret: requiredEnv("AUTH0_CLIENT_SECRET"),
      secret: requiredEnv("AUTH0_SECRET"),
      appBaseUrl: requiredEnv("APP_BASE_URL"),
      authorizationParameters: {
        scope: "openid profile email",
      },
    });
  }

  return client;
}

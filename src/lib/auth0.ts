import { Auth0Client } from "@auth0/nextjs-auth0/server";
import { domainFromIssuer, requiredEnv } from "@/lib/env";

let client: Auth0Client | undefined;

export function getAuth0(): Auth0Client {
  if (!client) {
    client = new Auth0Client({
      domain: domainFromIssuer(requiredEnv("AUTH0_ISSUER_BASE_URL")),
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

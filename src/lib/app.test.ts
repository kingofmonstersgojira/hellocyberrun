import assert from "node:assert/strict";
import test from "node:test";
import type { User } from "@auth0/nextjs-auth0/types";
import { domainFromIssuer, requiredEnv } from "./env";
import { ADMIN_ROLE, isAdmin, readRoles, ROLES_CLAIM } from "./roles";
import { addRegistration, cleanCompany } from "./store";
import type { Registration } from "./types";

function userWith(roles: unknown): User {
  return {
    sub: "auth0|person",
    [ROLES_CLAIM]: roles,
  };
}

test("admin is the namespaced role array or ADMIN_EMAILS allowlist", () => {
  assert.equal(isAdmin(userWith(["admin"])), true);
  assert.equal(isAdmin(userWith(["runner", "admin"])), true);
  assert.equal(isAdmin(userWith(["Admin"])), false);
  assert.equal(isAdmin(userWith("admin")), false);
  assert.equal(isAdmin(userWith([])), false);
  assert.equal(isAdmin(null), false);
  assert.deepEqual(readRoles(userWith(["admin"])), [ADMIN_ROLE]);

  const previous = process.env.ADMIN_EMAILS;
  process.env.ADMIN_EMAILS = "juliana.gozali@gmail.com, amanda.lau@okta.com";
  assert.equal(
    isAdmin({ sub: "google-oauth2|1", email: "juliana.gozali@gmail.com" }),
    true,
  );
  assert.equal(
    isAdmin({ sub: "google-oauth2|2", email: "runner@example.com" }),
    false,
  );
  if (previous === undefined) delete process.env.ADMIN_EMAILS;
  else process.env.ADMIN_EMAILS = previous;
});

test("issuer URL becomes the Auth0 domain", () => {
  assert.equal(domainFromIssuer("https://tenant.us.auth0.com"), "tenant.us.auth0.com");
  assert.equal(domainFromIssuer("https://tenant.us.auth0.com/"), "tenant.us.auth0.com");
  assert.equal(domainFromIssuer("tenant.us.auth0.com"), "tenant.us.auth0.com");
  assert.throws(() => domainFromIssuer("https://user:pass@tenant.auth0.com"));
});

test("required env is trimmed and missing values throw", () => {
  const previous = process.env.APP_BASE_URL;
  process.env.APP_BASE_URL = "  http://localhost:3040  ";
  assert.equal(requiredEnv("APP_BASE_URL"), "http://localhost:3040");
  delete process.env.AUTH0_SECRET;
  assert.throws(() => requiredEnv("AUTH0_SECRET"), /AUTH0_SECRET/);
  if (previous === undefined) delete process.env.APP_BASE_URL;
  else process.env.APP_BASE_URL = previous;
});

test("one registration per user per event, and status starts pending", () => {
  const registrations: Registration[] = [];
  const first = addRegistration(registrations, {
    eventId: "sg-cyber-run",
    userId: "auth0|a",
    name: "A Runner",
    email: "a@example.com",
    company: "Northwind",
    runnerType: "Easy jog",
    id: "reg-a",
    createdAt: "2026-12-04T00:00:00.000Z",
  });
  const again = addRegistration(registrations, {
    eventId: "sg-cyber-run",
    userId: "auth0|a",
    name: "A Runner",
    email: "a@example.com",
    company: "Other Co",
    runnerType: "Push",
  });
  addRegistration(registrations, {
    eventId: "sg-cyber-run",
    userId: "auth0|b",
    name: "B Runner",
    email: "b@example.com",
    company: "Contoso",
    runnerType: "Steady",
    id: "reg-b",
    createdAt: "2026-12-04T00:00:00.000Z",
  });
  addRegistration(registrations, {
    eventId: "other-event",
    userId: "auth0|a",
    name: "A Runner",
    email: "a@example.com",
    company: "Northwind",
    runnerType: "Easy jog",

    id: "reg-other",
    createdAt: "2026-12-04T00:00:00.000Z",
  });

  assert.equal(first.id, again.id);
  assert.equal(first.status, "pending");
  assert.equal(again.company, "Northwind");
  assert.equal(
    registrations.filter((registration) => registration.eventId === "sg-cyber-run").length,
    2,
  );
  assert.equal(cleanCompany("  Acme   Labs  "), "Acme Labs");
  assert.equal(cleanCompany("   "), null);
});

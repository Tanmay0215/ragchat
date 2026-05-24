import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../db";
import * as schema from "../db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  baseURL: (process.env.BETTER_AUTH_URL || "http://localhost:3001").replace(/\/$/, ''),
  basePath: "/api/auth",
  secret: process.env.BETTER_AUTH_SECRET || "change-this-secret-key",
  trustedOrigins: [
    (process.env.WEB_URL || "http://localhost:3000").replace(/\/$/, ''),
    "http://localhost:3000",
    "http://localhost:3001",
  ],
  advanced: {
    crossSubDomainCookies: {
      enabled: true,
    },
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
    }
  }
});

export type Session = typeof auth.$Infer.Session;

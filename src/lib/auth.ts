import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "@/db";
import * as schema from "@/db/schema";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

const compactOrigins = (origins: Array<string | undefined>) =>
  Array.from(
    new Set(
      origins
        .map((origin) => origin?.trim())
        .filter((origin): origin is string => Boolean(origin))
        .map((origin) => {
          try {
            return new URL(origin).origin;
          } catch {
            return origin;
          }
        }),
    ),
  );

const trustedOrigins = compactOrigins([
  process.env.BETTER_AUTH_URL,
  process.env.NEXT_PUBLIC_APP_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",") ?? []),
]);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    // No email provider is wired up in this project. In development we log
    // the reset URL to the server console so developers can copy it during
    // local testing. In production the log is suppressed — a real transport
    // (Resend, SES, etc.) must be wired up before this ships, otherwise
    // resets silently fail-closed rather than leaking tokens to server logs.
    sendResetPassword: async ({ user, url }) => {
      if (process.env.NODE_ENV !== "production") {
        console.log(
          `\n[auth] Password reset requested for ${user.email}\n[auth] Reset URL: ${url}\n`,
        );
      }
    },
    // Invalidate existing sessions once the password is changed so an
    // attacker who already had a session can't keep it.
    revokeSessionsOnPasswordReset: true,
  },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : undefined,
});

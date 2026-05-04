import { redirect } from "next/navigation";
import { auth } from "./auth";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profile } from "@/db/schema";

export const requireAuth = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) {
    redirect("/login");
  }
  return session;
};

export const requireUnAuth = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (session) {
    redirect("/");
  }
};

export const getProfileByUserId = async (userId: string) => {
  const [row] = await db.select().from(profile).where(eq(profile.userId, userId)).limit(1);
  return row ?? null;
};

export const requireProfile = async () => {
  const session = await requireAuth();
  const existing = await getProfileByUserId(session.user.id);
  if (!existing) {
    redirect("/onboarding");
  }
  return { session, profile: existing };
};

export const requireApiAuth = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) {
    throw new Response(JSON.stringify({ error: "UNAUTHENTICATED" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }
  return session;
};

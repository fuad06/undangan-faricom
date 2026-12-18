import { db } from "@/db";
import { rsvpWishes, guestInvitations } from "@/db/schema";
import { like, desc } from "drizzle-orm";

function getPeriodPrefix(prefix: string): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  return `${prefix}-${yyyy}${mm}-`;
}

export async function generateNextRsvpCode(): Promise<string> {
  const periodPrefix = getPeriodPrefix("RSVP");
  const latest = await db
    .select({ code: rsvpWishes.rsvpCode })
    .from(rsvpWishes)
    .where(like(rsvpWishes.rsvpCode, `${periodPrefix}%`))
    .orderBy(desc(rsvpWishes.rsvpCode))
    .limit(1);

  const lastCode = latest[0]?.code;
  const lastNum = lastCode ? parseInt(lastCode.split("-")[2] ?? "0", 10) : 0;
  const nextNum = (Number.isNaN(lastNum) ? 0 : lastNum) + 1;
  return `${periodPrefix}${String(nextNum).padStart(3, "0")}`;
}

export async function generateNextGuestCode(): Promise<string> {
  const periodPrefix = getPeriodPrefix("TMU");
  const latest = await db
    .select({ code: guestInvitations.guestCode })
    .from(guestInvitations)
    .where(like(guestInvitations.guestCode, `${periodPrefix}%`))
    .orderBy(desc(guestInvitations.guestCode))
    .limit(1);

  const lastCode = latest[0]?.code;
  const lastNum = lastCode ? parseInt(lastCode.split("-")[2] ?? "0", 10) : 0;
  const nextNum = (Number.isNaN(lastNum) ? 0 : lastNum) + 1;
  return `${periodPrefix}${String(nextNum).padStart(3, "0")}`;
}

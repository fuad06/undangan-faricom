import { db } from "./index";
import {
  weddingSettings,
  weddingEvents,
  itineraryItems,
  galleryPhotos,
  digitalGifts,
  rsvpWishes,
} from "./schema";
import { ensureSeeded } from "./seed";
import { asc, desc, eq, ilike, or, and, count, sql } from "drizzle-orm";

export async function getWeddingInvitationData() {
  await ensureSeeded();

  const [settingsRows, events, itinerary, gallery, gifts, wishes] =
    await Promise.all([
      db.select().from(weddingSettings).limit(1),
      db.select().from(weddingEvents).orderBy(asc(weddingEvents.sortOrder)),
      db.select().from(itineraryItems).orderBy(asc(itineraryItems.sortOrder)),
      db.select().from(galleryPhotos).orderBy(asc(galleryPhotos.sortOrder)),
      db.select().from(digitalGifts).orderBy(asc(digitalGifts.sortOrder)),
      db
        .select()
        .from(rsvpWishes)
        .orderBy(desc(rsvpWishes.createdAt))
        .limit(8),
    ]);

  const totalWishesRes = await db
    .select({ total: count() })
    .from(rsvpWishes);

  return {
    settings: settingsRows[0],
    events,
    itinerary,
    gallery,
    gifts,
    initialWishes: wishes,
    totalWishes: totalWishesRes[0]?.total ?? 0,
  };
}

export async function queryRsvpWishes(params: {
  search?: string;
  attendance?: string;
  limit?: number;
  offset?: number;
}) {
  await ensureSeeded();
  const limit = Math.min(Math.max(params.limit ?? 8, 1), 50);
  const offset = Math.max(params.offset ?? 0, 0);
  const conditions = [];

  if (params.search && params.search.trim()) {
    const q = `%${params.search.trim()}%`;
    conditions.push(
      or(
        ilike(rsvpWishes.guestName, q),
        ilike(rsvpWishes.origin, q),
        ilike(rsvpWishes.message, q),
        ilike(rsvpWishes.rsvpCode, q)
      )
    );
  }

  if (
    params.attendance &&
    ["hadir", "ragu", "tidak_hadir"].includes(params.attendance)
  ) {
    conditions.push(eq(rsvpWishes.attendance, params.attendance));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [items, totalRes, statsRes] = await Promise.all([
    db
      .select()
      .from(rsvpWishes)
      .where(whereClause)
      .orderBy(desc(rsvpWishes.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(rsvpWishes).where(whereClause),
    db
      .select({
        attendance: rsvpWishes.attendance,
        totalRows: count(),
        totalGuests: sql<number>`coalesce(sum(${rsvpWishes.guestCount}), 0)::int`,
      })
      .from(rsvpWishes)
      .groupBy(rsvpWishes.attendance),
  ]);

  const stats = {
    hadirCount: 0,
    hadirGuests: 0,
    raguCount: 0,
    tidakHadirCount: 0,
    totalWishes: 0,
  };

  for (const row of statsRes) {
    stats.totalWishes += row.totalRows;
    if (row.attendance === "hadir") {
      stats.hadirCount = row.totalRows;
      stats.hadirGuests = row.totalGuests;
    } else if (row.attendance === "ragu") {
      stats.raguCount = row.totalRows;
    } else if (row.attendance === "tidak_hadir") {
      stats.tidakHadirCount = row.totalRows;
    }
  }

  return {
    items,
    total: totalRes[0]?.total ?? 0,
    stats,
  };
}

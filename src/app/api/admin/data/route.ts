import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
  weddingSettings,
  weddingEvents,
  itineraryItems,
  galleryPhotos,
  digitalGifts,
  rsvpWishes,
  guestInvitations,
} from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { isAdminAuthenticated } from "@/lib/auth";
import { generateNextGuestCode } from "@/lib/code-generator";
import { asc, desc, eq } from "drizzle-orm";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureSeeded();

  const [settingsRows, events, itinerary, gallery, gifts, guests] =
    await Promise.all([
      db.select().from(weddingSettings).limit(1),
      db.select().from(weddingEvents).orderBy(asc(weddingEvents.sortOrder)),
      db.select().from(itineraryItems).orderBy(asc(itineraryItems.sortOrder)),
      db.select().from(galleryPhotos).orderBy(asc(galleryPhotos.sortOrder)),
      db.select().from(digitalGifts).orderBy(asc(digitalGifts.sortOrder)),
      db
        .select()
        .from(guestInvitations)
        .orderBy(desc(guestInvitations.createdAt)),
    ]);

  return NextResponse.json({
    settings: settingsRows[0],
    events,
    itinerary,
    gallery,
    gifts,
    guests,
  });
}

export async function PUT(request: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const action = String(body.action ?? "");

    if (action === "update_settings") {
      const s = body.settings ?? {};
      const existing = await db.select().from(weddingSettings).limit(1);
      const id = existing[0]?.id;
      if (!id) {
        return NextResponse.json(
          { error: "Data pengaturan tidak ditemukan." },
          { status: 404 }
        );
      }

      const [updated] = await db
        .update(weddingSettings)
        .set({
          monogram: String(s.monogram ?? "").trim() || "A | S",
          groomNickname: String(s.groomNickname ?? "").trim(),
          groomFullname: String(s.groomFullname ?? "").trim(),
          groomParents: String(s.groomParents ?? "").trim(),
          groomPhoto: String(s.groomPhoto ?? "").trim(),
          groomIg: String(s.groomIg ?? "").trim(),
          brideNickname: String(s.brideNickname ?? "").trim(),
          brideFullname: String(s.brideFullname ?? "").trim(),
          brideParents: String(s.brideParents ?? "").trim(),
          bridePhoto: String(s.bridePhoto ?? "").trim(),
          brideIg: String(s.brideIg ?? "").trim(),
          heroPhoto: String(s.heroPhoto ?? "").trim(),
          closingPhoto: String(s.closingPhoto ?? "").trim(),
          audioUrl: String(s.audioUrl ?? "").trim(),
          quoteArabic: String(s.quoteArabic ?? "").trim(),
          quoteText: String(s.quoteText ?? "").trim(),
          quoteSource: String(s.quoteSource ?? "").trim(),
          openingGreeting: String(s.openingGreeting ?? "").trim(),
          closingText: String(s.closingText ?? "").trim(),
          countdownTarget: String(s.countdownTarget ?? "").trim(),
          whatsappNumber: String(s.whatsappNumber ?? "").replace(/\D/g, ""),
          waBubbleText: String(s.waBubbleText ?? "").trim(),
          updatedAt: new Date(),
        })
        .where(eq(weddingSettings.id, id))
        .returning();

      revalidatePath("/");
      return NextResponse.json({ settings: updated });
    }

    if (action === "update_events") {
      const eventsList = Array.isArray(body.events) ? body.events : [];
      for (const ev of eventsList) {
        if (!ev.id) continue;
        await db
          .update(weddingEvents)
          .set({
            title: String(ev.title ?? "").trim(),
            eventDate: String(ev.eventDate ?? "").trim(),
            timeRange: String(ev.timeRange ?? "").trim(),
            venueName: String(ev.venueName ?? "").trim(),
            address: String(ev.address ?? "").trim(),
            mapsUrl: String(ev.mapsUrl ?? "").trim(),
            mapsEmbedUrl: String(ev.mapsEmbedUrl ?? "").trim(),
          })
          .where(eq(weddingEvents.id, Number(ev.id)));
      }
      const events = await db
        .select()
        .from(weddingEvents)
        .orderBy(asc(weddingEvents.sortOrder));
      revalidatePath("/");
      return NextResponse.json({ events });
    }

    if (action === "add_itinerary") {
      const [item] = await db
        .insert(itineraryItems)
        .values({
          timeLabel: String(body.timeLabel ?? "").trim(),
          title: String(body.title ?? "").trim(),
          iconKey: String(body.iconKey ?? "sparkles").trim(),
          sortOrder: Number(body.sortOrder ?? 10),
        })
        .returning();
      revalidatePath("/");
      return NextResponse.json({ item });
    }

    if (action === "delete_itinerary") {
      await db
        .delete(itineraryItems)
        .where(eq(itineraryItems.id, Number(body.id)));
      revalidatePath("/");
      return NextResponse.json({ ok: true });
    }

    if (action === "add_gallery") {
      const imageUrl = String(body.imageUrl ?? "").trim();
      const caption = String(body.caption ?? "").trim();
      if (!imageUrl) {
        return NextResponse.json(
          { error: "URL foto tidak boleh kosong." },
          { status: 400 }
        );
      }
      const [item] = await db
        .insert(galleryPhotos)
        .values({
          imageUrl,
          caption,
          sortOrder: Number(body.sortOrder ?? 10),
        })
        .returning();
      revalidatePath("/");
      return NextResponse.json({ item });
    }

    if (action === "delete_gallery") {
      await db
        .delete(galleryPhotos)
        .where(eq(galleryPhotos.id, Number(body.id)));
      revalidatePath("/");
      return NextResponse.json({ ok: true });
    }

    if (action === "add_gift") {
      const bankName = String(body.bankName ?? "").trim();
      const accountNumber = String(body.accountNumber ?? "").trim();
      const accountHolder = String(body.accountHolder ?? "").trim();
      if (!bankName || !accountNumber || !accountHolder) {
        return NextResponse.json(
          { error: "Lengkapi nama bank/e-wallet, nomor, dan atas nama." },
          { status: 400 }
        );
      }
      const [item] = await db
        .insert(digitalGifts)
        .values({
          bankName,
          accountNumber,
          accountHolder,
          giftType: String(body.giftType ?? "bank"),
          sortOrder: Number(body.sortOrder ?? 10),
        })
        .returning();
      revalidatePath("/");
      return NextResponse.json({ item });
    }

    if (action === "delete_gift") {
      await db
        .delete(digitalGifts)
        .where(eq(digitalGifts.id, Number(body.id)));
      revalidatePath("/");
      return NextResponse.json({ ok: true });
    }

    if (action === "add_guest") {
      const guestName = String(body.guestName ?? "").trim();
      const whatsappNumber = String(body.whatsappNumber ?? "").replace(
        /\D/g,
        ""
      );
      if (!guestName) {
        return NextResponse.json(
          { error: "Nama tamu wajib diisi." },
          { status: 400 }
        );
      }
      const guestCode = await generateNextGuestCode();
      const [item] = await db
        .insert(guestInvitations)
        .values({
          guestCode,
          guestName,
          whatsappNumber,
        })
        .returning();
      return NextResponse.json({ item });
    }

    if (action === "delete_guest") {
      await db
        .delete(guestInvitations)
        .where(eq(guestInvitations.id, Number(body.id)));
      return NextResponse.json({ ok: true });
    }

    if (action === "delete_rsvp") {
      await db.delete(rsvpWishes).where(eq(rsvpWishes.id, Number(body.id)));
      revalidatePath("/");
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json(
      { error: "Aksi tidak dikenali." },
      { status: 400 }
    );
  } catch (err) {
    console.error("PUT /api/admin/data error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan data." },
      { status: 500 }
    );
  }
}

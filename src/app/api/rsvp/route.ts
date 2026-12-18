import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { rsvpWishes } from "@/db/schema";
import { queryRsvpWishes } from "@/db/queries";
import { generateNextRsvpCode } from "@/lib/code-generator";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? "";
    const attendance = searchParams.get("attendance") ?? "";
    const limit = parseInt(searchParams.get("limit") ?? "8", 10);
    const offset = parseInt(searchParams.get("offset") ?? "0", 10);

    const data = await queryRsvpWishes({
      search,
      attendance,
      limit: Number.isNaN(limit) ? 8 : limit,
      offset: Number.isNaN(offset) ? 0 : offset,
    });

    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/rsvp error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar RSVP." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const guestName = String(body.guestName ?? "").trim();
    const origin = String(body.origin ?? "").trim();
    const attendance = String(body.attendance ?? "").trim();
    const rawCount = Number(body.guestCount ?? 1);
    const guestCount =
      attendance === "hadir"
        ? Math.min(Math.max(Number.isFinite(rawCount) ? Math.round(rawCount) : 1, 1), 10)
        : 0;
    const message = String(body.message ?? "").trim();
    const sentViaWa = Boolean(body.sentViaWa);

    if (guestName.length < 2 || guestName.length > 80) {
      return NextResponse.json(
        { error: "Nama lengkap wajib diisi (2–80 karakter)." },
        { status: 400 }
      );
    }

    if (!["hadir", "ragu", "tidak_hadir"].includes(attendance)) {
      return NextResponse.json(
        { error: "Pilih status kehadiran yang valid." },
        { status: 400 }
      );
    }

    if (message.length < 2 || message.length > 500) {
      return NextResponse.json(
        { error: "Ucapan & doa wajib diisi (2–500 karakter)." },
        { status: 400 }
      );
    }

    let inserted = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const rsvpCode = await generateNextRsvpCode();
        const [row] = await db
          .insert(rsvpWishes)
          .values({
            rsvpCode,
            guestName,
            origin: origin.slice(0, 80),
            attendance,
            guestCount,
            message,
            sentViaWa,
          })
          .returning();
        inserted = row;
        break;
      } catch (err) {
        if (attempt === 2) throw err;
      }
    }

    revalidatePath("/");
    return NextResponse.json({ item: inserted }, { status: 201 });
  } catch (err) {
    console.error("POST /api/rsvp error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan konfirmasi Anda." },
      { status: 500 }
    );
  }
}

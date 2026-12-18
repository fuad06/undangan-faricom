import { db } from "./index";
import {
  weddingSettings,
  weddingEvents,
  itineraryItems,
  galleryPhotos,
  digitalGifts,
  rsvpWishes,
} from "./schema";
import { count } from "drizzle-orm";

let seededPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seededPromise) {
    seededPromise = runSeed().catch((err) => {
      seededPromise = null;
      throw err;
    });
  }
  return seededPromise;
}

async function runSeed(): Promise<void> {
  const existing = await db.select({ total: count() }).from(weddingSettings);
  if ((existing[0]?.total ?? 0) > 0) return;

  await db.insert(weddingSettings).values({
    monogram: "A | S",
    groomNickname: "Ahmad",
    groomFullname: "Ahmad Fauzi, S.Kom",
    groomParents: "Putra dari Bapak H. Hendra Wijaya & Ibu Hj. Siti Aminah",
    groomPhoto: "/images/groom.jpg",
    groomIg: "@ahmadfauzi",
    brideNickname: "Siti",
    brideFullname: "Siti Rahmawati, S.Pd",
    brideParents: "Putri dari Bapak H. Budi Santoso & Ibu Hj. Nurhayati",
    bridePhoto: "/images/bride.jpg",
    brideIg: "@sitirahma",
    heroPhoto: "/images/hero.jpg",
    closingPhoto: "/images/closing.jpg",
    audioUrl: "/audio/wedding-melody.wav",
    quoteArabic:
      "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُمْ مِنْ أَنْفُسِكُمْ أَزْوَاجًا لِتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَوَدَّةً وَرَحْمَةً",
    quoteText:
      "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
    quoteSource: "QS. Ar-Rum : 21",
    openingGreeting:
      "Assalamu'alaikum Warahmatullahi Wabarakatuh. Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian acara pernikahan putra-putri kami.",
    closingText:
      "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu kepada kedua mempelai.",
    countdownTarget: "2027-04-18T08:00:00+07:00",
    whatsappNumber: "6281234567890",
    waBubbleText:
      "Ada pertanyaan seputar lokasi atau konfirmasi kehadiran? Chat kami via WhatsApp",
  });

  await db
    .insert(weddingEvents)
    .values([
      {
        slug: "khajatan",
        title: "Acara Khajatan & Pengajian",
        eventDate: "Sabtu, 17 April 2027",
        timeRange: "19:00 WIB - Selesai",
        venueName: "Kediaman Mempelai Wanita",
        address: "Jl. Melati Indah No. 24, Ajibarang Kulon, Banyumas",
        mapsUrl: "https://maps.google.com/?q=-7.4167,109.0750",
        mapsEmbedUrl:
          "https://www.google.com/maps?q=-7.4167,109.0750&z=15&output=embed",
        sortOrder: 1,
      },
      {
        slug: "akad",
        title: "Akad Nikah",
        eventDate: "Minggu, 18 April 2027",
        timeRange: "08:00 - 10:00 WIB",
        venueName: "Masjid Agung Baitussalam",
        address: "Jl. Masjid Besar No. 08, Purwokerto Barat, Banyumas",
        mapsUrl: "https://maps.google.com/?q=-7.4244,109.2302",
        mapsEmbedUrl:
          "https://www.google.com/maps?q=-7.4244,109.2302&z=15&output=embed",
        sortOrder: 2,
      },
      {
        slug: "resepsi",
        title: "Resepsi Pernikahan",
        eventDate: "Minggu, 18 April 2027",
        timeRange: "11:00 - 15:00 WIB",
        venueName: "Pendopo Taman Asri",
        address: "Jl. Kebun Raya No. 12, Purwokerto Utara, Banyumas",
        mapsUrl: "https://maps.google.com/?q=-7.4190,109.2345",
        mapsEmbedUrl:
          "https://www.google.com/maps?q=-7.4190,109.2345&z=15&output=embed",
        sortOrder: 3,
      },
    ])
    .onConflictDoNothing();

  const existingItinerary = await db
    .select({ total: count() })
    .from(itineraryItems);
  if ((existingItinerary[0]?.total ?? 0) === 0) {
    await db.insert(itineraryItems).values([
      {
        timeLabel: "08:00 WIB",
        title: "Akad Nikah & Ijab Kabul",
        iconKey: "landmark",
        sortOrder: 1,
      },
      {
        timeLabel: "10:00 WIB",
        title: "Sesi Foto Keluarga",
        iconKey: "camera",
        sortOrder: 2,
      },
      {
        timeLabel: "11:00 WIB",
        title: "Kirab & Pembukaan Resepsi",
        iconKey: "heart",
        sortOrder: 3,
      },
      {
        timeLabel: "12:00 WIB",
        title: "Jamuan Makan Siang",
        iconKey: "utensils",
        sortOrder: 4,
      },
      {
        timeLabel: "14:00 WIB",
        title: "Ramah Tamah & Foto Tamu",
        iconKey: "sparkles",
        sortOrder: 5,
      },
      {
        timeLabel: "15:00 WIB",
        title: "Penutup & Doa Bersama",
        iconKey: "mappin",
        sortOrder: 6,
      },
    ]);
  }

  const existingGallery = await db
    .select({ total: count() })
    .from(galleryPhotos);
  if ((existingGallery[0]?.total ?? 0) === 0) {
    await db.insert(galleryPhotos).values([
      {
        imageUrl: "/images/hero.jpg",
        caption: "Momen Taman Botanical",
        sortOrder: 1,
      },
      {
        imageUrl: "/images/groom.jpg",
        caption: "Potret Mempelai Pria",
        sortOrder: 2,
      },
      {
        imageUrl: "/images/bride.jpg",
        caption: "Potret Mempelai Wanita",
        sortOrder: 3,
      },
      {
        imageUrl: "/images/closing.jpg",
        caption: "Menuju Hari Bahagia",
        sortOrder: 4,
      },
    ]);
  }

  const existingGifts = await db.select({ total: count() }).from(digitalGifts);
  if ((existingGifts[0]?.total ?? 0) === 0) {
    await db.insert(digitalGifts).values([
      {
        bankName: "Bank Syariah Indonesia (BSI)",
        accountNumber: "7182901234",
        accountHolder: "Ahmad Fauzi",
        giftType: "bank",
        sortOrder: 1,
      },
      {
        bankName: "Bank Mandiri",
        accountNumber: "1390012345678",
        accountHolder: "Siti Rahmawati",
        giftType: "bank",
        sortOrder: 2,
      },
    ]);
  }

  const existingRsvp = await db.select({ total: count() }).from(rsvpWishes);
  if ((existingRsvp[0]?.total ?? 0) === 0) {
    await db
      .insert(rsvpWishes)
      .values([
        {
          rsvpCode: "RSVP-202612-001",
          guestName: "H. Ridwan & Keluarga",
          origin: "Purwokerto",
          attendance: "hadir",
          guestCount: 2,
          message:
            "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fi khair. Semoga menjadi keluarga sakinah, mawaddah, warahmah.",
          sentViaWa: false,
        },
        {
          rsvpCode: "RSVP-202612-002",
          guestName: "Nadia Putri",
          origin: "Yogyakarta",
          attendance: "hadir",
          guestCount: 1,
          message:
            "Selamat menempuh hidup baru Ahmad & Siti! Semoga langgeng sampai surga-Nya.",
          sentViaWa: false,
        },
      ])
      .onConflictDoNothing();
  }
}

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Gift,
  Heart,
  Images,
  Landmark,
  MailOpen,
  MapPin,
  MessageCircle,
  Music,
  Navigation,
  Pause,
  Send,
  Sparkles,
  Users,
  Utensils,
  X,
} from "lucide-react";
import type {
  DigitalGift,
  GalleryPhoto,
  ItineraryItem,
  RsvpWish,
  WeddingEvent,
  WeddingSettings,
} from "@/db/schema";
import {
  BotanicalDivider,
  CornerFoliageTopLeft,
  CornerFoliageTopRight,
} from "./BotanicalOrnament";
import { FallingPetals } from "./FallingPetals";

interface Props {
  settings: WeddingSettings;
  events: WeddingEvent[];
  itinerary: ItineraryItem[];
  gallery: GalleryPhoto[];
  gifts: DigitalGift[];
  initialWishes: RsvpWish[];
  totalWishes: number;
  guestNameFromUrl: string;
}

function getItineraryIcon(iconKey: string) {
  switch (iconKey) {
    case "landmark":
      return <Landmark className="h-5 w-5 text-[#3B4430]" strokeWidth={1.6} />;
    case "camera":
      return <Camera className="h-5 w-5 text-[#3B4430]" strokeWidth={1.6} />;
    case "heart":
      return <Heart className="h-5 w-5 text-[#3B4430]" strokeWidth={1.6} />;
    case "utensils":
      return <Utensils className="h-5 w-5 text-[#3B4430]" strokeWidth={1.6} />;
    case "mappin":
      return <MapPin className="h-5 w-5 text-[#3B4430]" strokeWidth={1.6} />;
    default:
      return <Sparkles className="h-5 w-5 text-[#3B4430]" strokeWidth={1.6} />;
  }
}

function formatDateParts(isoString: string) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) {
    return { month: "APRIL", weekday: "MINGGU", day: "18", year: "2027" };
  }
  const months = [
    "JANUARI",
    "FEBRUARI",
    "MARET",
    "APRIL",
    "MEI",
    "JUNI",
    "JULI",
    "AGUSTUS",
    "SEPTEMBER",
    "OKTOBER",
    "NOVEMBER",
    "DESEMBER",
  ];
  const days = [
    "MINGGU",
    "SENIN",
    "SELASA",
    "RABU",
    "KAMIS",
    "JUMAT",
    "SABTU",
  ];
  return {
    month: months[d.getMonth()],
    weekday: days[d.getDay()],
    day: String(d.getDate()).padStart(2, "0"),
    year: String(d.getFullYear()),
  };
}

export function WeddingInvitationClient({
  settings,
  events,
  itinerary,
  gallery,
  gifts,
  initialWishes,
  totalWishes: initialTotalWishes,
  guestNameFromUrl,
}: Props) {
  const [isOpened, setIsOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeNav, setActiveNav] = useState("mempelai");
  const [activeMapEventId, setActiveMapEventId] = useState<number>(
    events[1]?.id ?? events[0]?.id ?? 0
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [waBubbleOpen, setWaBubbleOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Countdown state
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    finished: boolean;
  } | null>(null);

  // RSVP & Guestbook state
  const [wishes, setWishes] = useState<RsvpWish[]>(initialWishes);
  const [totalWishes, setTotalWishes] = useState(initialTotalWishes);
  const [loadingMore, setLoadingMore] = useState(false);
  const [filterAttendance, setFilterAttendance] = useState("");

  const [guestName, setGuestName] = useState(guestNameFromUrl || "");
  const [origin, setOrigin] = useState("");
  const [attendance, setAttendance] = useState<"hadir" | "ragu" | "tidak_hadir">(
    "hadir"
  );
  const [guestCount, setGuestCount] = useState(1);
  const [message, setMessage] = useState("");
  const [alsoOpenWa, setAlsoOpenWa] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dateParts = useMemo(
    () => formatDateParts(settings.countdownTarget),
    [settings.countdownTarget]
  );

  const showToast = (text: string) => {
    setToastMsg(text);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === text ? null : prev));
    }, 3200);
  };

  // Countdown timer effect
  useEffect(() => {
    const targetMs = new Date(settings.countdownTarget).getTime();
    const updateCountdown = () => {
      const diff = targetMs - Date.now();
      if (Number.isNaN(targetMs) || diff <= 0) {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          finished: true,
        });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        finished: false,
      });
    };
    updateCountdown();
    const id = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(id);
  }, [settings.countdownTarget]);

  // Animation on Scroll & Active Bottom Nav observer
  useEffect(() => {
    if (!isOpened) return;

    const revealElements = document.querySelectorAll(".reveal-on-scroll");
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.12 }
    );
    revealElements.forEach((el) => revealObserver.observe(el));

    const sectionIds = ["mempelai", "acara", "galeri", "amplop", "rsvp"];
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -45% 0px" }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) navObserver.observe(el);
    });

    return () => {
      revealObserver.disconnect();
      navObserver.disconnect();
    };
  }, [isOpened]);

  const handleOpenInvitation = () => {
    setIsOpened(true);
    const audioEl = audioRef.current;
    if (audioEl) {
      audioEl.volume = 0.45;
      audioEl
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
    window.setTimeout(() => {
      const quoteEl = document.getElementById("quote");
      if (quoteEl) {
        quoteEl.scrollIntoView({ behavior: "smooth" });
      }
    }, 180);
  };

  const toggleMusic = () => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    if (audioEl.paused) {
      audioEl
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => showToast("Ketuk layar untuk memutar audio."));
    } else {
      audioEl.pause();
      setIsPlaying(false);
    }
  };

  const handleCopyAccount = async (gift: DigitalGift) => {
    try {
      await navigator.clipboard.writeText(gift.accountNumber);
      setCopiedId(gift.id);
      showToast(`Nomor ${gift.bankName} berhasil disalin!`);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      showToast("Gagal menyalin otomatis, silakan salin manual.");
    }
  };

  const buildWhatsappUrl = (customText: string) => {
    const phone = settings.whatsappNumber.replace(/\D/g, "");
    return `https://wa.me/${phone}?text=${encodeURIComponent(customText)}`;
  };

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName,
          origin,
          attendance,
          guestCount: attendance === "hadir" ? guestCount : 0,
          message,
          sentViaWa: alsoOpenWa,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal mengirim konfirmasi.");
        return;
      }

      if (json.item) {
        setWishes((prev) => [json.item, ...prev]);
        setTotalWishes((prev) => prev + 1);
      }

      const statusLabel =
        attendance === "hadir"
          ? `Hadir (${guestCount} orang)`
          : attendance === "ragu"
          ? "Masih Ragu"
          : "Berhalangan Hadir";

      const waText =
        `Assalamu'alaikum ${settings.groomNickname} & ${settings.brideNickname},\n\n` +
        `Konfirmasi Kehadiran Undangan (${json.item?.rsvpCode ?? "RSVP"}):\n` +
        `• Nama: ${guestName}\n` +
        (origin ? `• Asal/Hubungan: ${origin}\n` : "") +
        `• Status: ${statusLabel}\n` +
        `• Ucapan & Doa: "${message}"\n\n` +
        `Terima kasih atas undangannya.`;

      showToast("Terima kasih! RSVP & doa Anda telah tersimpan.");

      if (alsoOpenWa && settings.whatsappNumber) {
        window.open(buildWhatsappUrl(waText), "_blank", "noopener,noreferrer");
      }

      setOrigin("");
      setMessage("");
    } catch {
      showToast("Koneksi bermasalah. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoadWishes = async (
    nextOffset: number,
    nextFilter: string,
    append: boolean
  ) => {
    setLoadingMore(true);
    try {
      const params = new URLSearchParams({
        limit: "8",
        offset: String(nextOffset),
      });
      if (nextFilter) params.set("attendance", nextFilter);
      const res = await fetch(`/api/rsvp?${params.toString()}`);
      const json = await res.json();
      if (res.ok) {
        setWishes((prev) => (append ? [...prev, ...json.items] : json.items));
        setTotalWishes(json.total);
      }
    } catch {
      showToast("Gagal memuat daftar ucapan.");
    } finally {
      setLoadingMore(false);
    }
  };

  const activeMapEvent =
    events.find((ev) => ev.id === activeMapEventId) ?? events[0];

  return (
    <div className="relative min-h-screen bg-[#FAF8F3] text-[#2A2F24]">
      {/* Elemen Audio Standar Undangan Digital */}
      <audio
        id="myAudio"
        ref={audioRef}
        loop
        src={settings.audioUrl}
        preload="auto"
      />

      {/* Efek Bunga Gugur (Falling Petals) */}
      <FallingPetals active={isOpened} />

      {/* Toast Notification Kustom */}
      {toastMsg && (
        <div className="fixed top-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#3B4430] px-5 py-2.5 text-xs font-medium text-[#FAF8F3] shadow-lg transition-all sm:text-sm">
          {toastMsg}
        </div>
      )}

      {/* ==================== HERO / COVER SECTION ==================== */}
      <section
        id="hero"
        className={`relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12 transition-all duration-700 ${
          isOpened ? "pb-16" : ""
        }`}
      >
        <CornerFoliageTopLeft className="absolute top-0 left-0 h-44 w-44 sm:h-64 sm:w-64" />
        <CornerFoliageTopRight className="absolute top-0 right-0 h-44 w-44 sm:h-64 sm:w-64" />

        <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center text-center">
          <p className="font-serif-editorial text-xs tracking-[0.35em] text-[#6E7F5E] uppercase sm:text-sm">
            The Wedding Of
          </p>

          {/* Monogram */}
          <div className="mt-2 font-serif-editorial text-4xl font-light tracking-[0.18em] text-[#3B4430] sm:text-5xl">
            {settings.monogram}
          </div>

          {/* Foto Utama Mempelai */}
          <div className="botanical-photo-frame mt-6 w-full max-w-[360px] border border-[#E5DEC9] bg-[#F4EFE6] sm:max-w-[420px]">
            <img
              src={settings.heroPhoto}
              alt={`${settings.groomNickname} & ${settings.brideNickname}`}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          {/* Nama Mempelai Kaligrafi */}
          <h1 className="font-script mt-7 text-5xl text-[#3B4430] sm:text-6xl">
            {settings.groomNickname} &amp; {settings.brideNickname}
          </h1>

          {/* Blok Tanggal Editorial */}
          <div className="mt-4 flex items-center justify-center gap-4 border-y border-[#C2B298]/60 px-6 py-2.5 font-serif-editorial text-[#3B4430]">
            <span className="text-xs tracking-[0.22em] uppercase sm:text-sm">
              {dateParts.weekday}
            </span>
            <span className="h-6 w-px bg-[#C2B298]" />
            <div className="flex flex-col items-center leading-none">
              <span className="text-[11px] tracking-[0.24em] text-[#6E7F5E]">
                {dateParts.month}
              </span>
              <span className="text-3xl font-semibold sm:text-4xl">
                {dateParts.day}
              </span>
            </div>
            <span className="h-6 w-px bg-[#C2B298]" />
            <span className="text-xs tracking-[0.22em] uppercase sm:text-sm">
              {dateParts.year}
            </span>
          </div>

          {/* Sapaan Nama Tamu Personal */}
          <div className="mt-6 w-full max-w-sm rounded-2xl border border-[#DFD7C4] bg-[#F4EFE6]/90 px-5 py-3.5 shadow-sm backdrop-blur-sm">
            <p className="text-[11px] font-medium tracking-[0.18em] text-[#758467] uppercase">
              Kepada Yth. Bapak/Ibu/Saudara/i
            </p>
            <p className="font-serif-editorial mt-1 text-xl font-semibold text-[#2A2F24]">
              {guestNameFromUrl || "Tamu Undangan Terhormat"}
            </p>
          </div>

          {!isOpened ? (
            <button
              type="button"
              onClick={handleOpenInvitation}
              className="mt-7 inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#3B4430] px-8 py-3.5 text-sm font-semibold tracking-wider text-[#FAF8F3] shadow-lg transition-all duration-200 hover:bg-[#2A3122] hover:shadow-xl focus-visible:ring-2 focus-visible:ring-[#3B4430] focus-visible:ring-offset-2 active:scale-95"
            >
              <MailOpen className="h-4 w-4" />
              Buka Undangan
            </button>
          ) : (
            <a
              href="#quote"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#3B4430]/30 bg-white/70 px-6 py-2.5 text-xs font-medium tracking-wider text-[#3B4430] transition-all hover:bg-[#3B4430] hover:text-[#FAF8F3]"
            >
              Gulir ke Bawah
            </a>
          )}
        </div>
      </section>

      {/* ==================== KONTEN UTAMA UNDANGAN ==================== */}
      {isOpened && (
        <main className="relative z-10 pb-28">
          {/* 1. QUOTE / AYAT SECTION */}
          <section
            id="quote"
            className="reveal-on-scroll mx-auto max-w-2xl px-5 py-16 text-center"
          >
            <BotanicalDivider />
            <div className="mt-4 rounded-3xl border border-[#E5DEC9] bg-[#F4EFE6]/70 px-6 py-9 shadow-sm sm:px-10">
              {settings.quoteArabic && (
                <p
                  dir="rtl"
                  className="font-arabic text-2xl leading-[2.2] text-[#3B4430] sm:text-3xl"
                >
                  {settings.quoteArabic}
                </p>
              )}
              <p className="font-serif-editorial mt-5 text-lg italic leading-relaxed text-[#2A2F24] sm:text-xl">
                &ldquo;{settings.quoteText}&rdquo;
              </p>
              <p className="mt-4 text-xs font-semibold tracking-[0.25em] text-[#6E7F5E] uppercase">
                — {settings.quoteSource} —
              </p>
            </div>
          </section>

          {/* 2. PROFIL MEMPELAI SECTION */}
          <section
            id="mempelai"
            className="reveal-on-scroll mx-auto max-w-4xl px-5 py-12 text-center"
          >
            <p className="text-xs font-semibold tracking-[0.28em] text-[#6E7F5E] uppercase">
              Bismillahirrahmanirrahim
            </p>
            <h2 className="font-serif-editorial mt-2 text-3xl font-semibold text-[#3B4430] sm:text-4xl">
              Mempelai Berbahagia
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#555D4B]">
              {settings.openingGreeting}
            </p>

            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
              {/* Mempelai Pria */}
              <div className="flex flex-col items-center rounded-3xl border border-[#E5DEC9] bg-white/75 p-7 shadow-sm transition-all duration-200 hover:shadow-md">
                <div className="relative h-48 w-48 overflow-hidden rounded-full border-4 border-[#E7ECE2] p-1.5 shadow-inner sm:h-52 sm:w-52">
                  <img
                    src={settings.groomPhoto}
                    alt={settings.groomFullname}
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
                <span className="mt-5 text-[11px] font-semibold tracking-[0.25em] text-[#758467] uppercase">
                  Mempelai Pria
                </span>
                <h3 className="font-script mt-1 text-4xl text-[#3B4430]">
                  {settings.groomNickname}
                </h3>
                <p className="font-serif-editorial mt-1 text-xl font-semibold text-[#2A2F24]">
                  {settings.groomFullname}
                </p>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#5B6350]">
                  {settings.groomParents}
                </p>
                {settings.groomIg && (
                  <span className="mt-3 inline-flex items-center rounded-full bg-[#E7ECE2] px-3.5 py-1 text-xs font-medium text-[#3B4430]">
                    {settings.groomIg}
                  </span>
                )}
              </div>

              {/* Mempelai Wanita */}
              <div className="flex flex-col items-center rounded-3xl border border-[#E5DEC9] bg-white/75 p-7 shadow-sm transition-all duration-200 hover:shadow-md">
                <div className="relative h-48 w-48 overflow-hidden rounded-full border-4 border-[#E7ECE2] p-1.5 shadow-inner sm:h-52 sm:w-52">
                  <img
                    src={settings.bridePhoto}
                    alt={settings.brideFullname}
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
                <span className="mt-5 text-[11px] font-semibold tracking-[0.25em] text-[#758467] uppercase">
                  Mempelai Wanita
                </span>
                <h3 className="font-script mt-1 text-4xl text-[#3B4430]">
                  {settings.brideNickname}
                </h3>
                <p className="font-serif-editorial mt-1 text-xl font-semibold text-[#2A2F24]">
                  {settings.brideFullname}
                </p>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#5B6350]">
                  {settings.brideParents}
                </p>
                {settings.brideIg && (
                  <span className="mt-3 inline-flex items-center rounded-full bg-[#E7ECE2] px-3.5 py-1 text-xs font-medium text-[#3B4430]">
                    {settings.brideIg}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* 3. COUNTDOWN TIMER SECTION */}
          <section className="reveal-on-scroll mx-auto max-w-3xl px-5 py-12 text-center">
            <div className="rounded-3xl border border-[#DFD7C4] bg-[#E7ECE2]/65 px-5 py-9 shadow-sm">
              <p className="text-xs font-semibold tracking-[0.28em] text-[#6E7F5E] uppercase">
                Menuju Hari Bahagia
              </p>
              <h2 className="font-serif-editorial mt-1 text-3xl font-semibold text-[#3B4430]">
                Hitung Mundur Acara
              </h2>

              <div className="mt-6 grid grid-cols-4 gap-2.5 sm:gap-5">
                {[
                  { label: "Hari", val: timeLeft?.days ?? 0 },
                  { label: "Jam", val: timeLeft?.hours ?? 0 },
                  { label: "Menit", val: timeLeft?.minutes ?? 0 },
                  { label: "Detik", val: timeLeft?.seconds ?? 0 },
                ].map((box) => (
                  <div
                    key={box.label}
                    className="flex flex-col items-center justify-center rounded-2xl border border-[#D4CCB8] bg-[#FAF8F3] py-4 shadow-xs"
                  >
                    <span className="font-serif-editorial text-3xl font-bold text-[#3B4430] sm:text-4xl">
                      {String(box.val).padStart(2, "0")}
                    </span>
                    <span className="mt-1 text-[11px] font-medium tracking-widest text-[#6E7F5E] uppercase">
                      {box.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. ACARA (KHAJATAN, AKAD NIKAH, RESEPSI) + GOOGLE MAPS + RUNDOWN */}
          <section
            id="acara"
            className="reveal-on-scroll mx-auto max-w-5xl px-5 py-14"
          >
            <div className="text-center">
              <BotanicalDivider />
              <p className="mt-2 text-xs font-semibold tracking-[0.28em] text-[#6E7F5E] uppercase">
                Save The Date
              </p>
              <h2 className="font-serif-editorial mt-1 text-3xl font-semibold text-[#3B4430] sm:text-4xl">
                Rangkaian Acara
              </h2>
            </div>

            {/* Grid 3 Acara: Khajatan, Akad Nikah, Resepsi */}
            <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-3">
              {events.map((ev) => (
                <article
                  key={ev.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#DFD7C4] bg-white/85 p-6 text-center shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#E7ECE2] text-[#3B4430]">
                      <Calendar className="h-5 w-5" />
                    </span>
                    <h3 className="font-serif-editorial mt-4 text-2xl font-semibold text-[#3B4430]">
                      {ev.title}
                    </h3>
                    <div className="mt-4 space-y-2 text-sm text-[#4A5240]">
                      <p className="font-semibold text-[#2A2F24]">
                        {ev.eventDate}
                      </p>
                      <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#6E7F5E]">
                        <Clock className="h-3.5 w-3.5" />
                        {ev.timeRange}
                      </p>
                      <div className="pt-2">
                        <p className="font-semibold text-[#3B4430]">
                          {ev.venueName}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#5B6350]">
                          {ev.address}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-2">
                    <a
                      href={ev.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3B4430] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#FAF8F3] uppercase transition-all hover:bg-[#2A3122]"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      Buka Google Maps
                    </a>
                    <button
                      type="button"
                      onClick={() => setActiveMapEventId(ev.id)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#3B4430]/25 px-4 py-2 text-xs font-medium text-[#3B4430] transition-all hover:bg-[#E7ECE2]"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      Tampilkan di Peta
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Integrasi Google Maps Interaktif */}
            {activeMapEvent && (
              <div className="mt-10 overflow-hidden rounded-3xl border border-[#DFD7C4] bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E2D4] bg-[#F4EFE6] px-5 py-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#3B4430]">
                    <MapPin className="h-4 w-4 text-[#6E7F5E]" />
                    <span>Peta Lokasi: {activeMapEvent.venueName}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {events.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setActiveMapEventId(ev.id)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                          ev.id === activeMapEvent.id
                            ? "bg-[#3B4430] text-[#FAF8F3]"
                            : "bg-white text-[#3B4430] hover:bg-[#E7ECE2]"
                        }`}
                      >
                        {ev.title}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="aspect-[16/10] w-full bg-[#E7ECE2] sm:aspect-[16/7]">
                  <iframe
                    title={`Peta ${activeMapEvent.venueName}`}
                    src={activeMapEvent.mapsEmbedUrl}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </div>
            )}

            {/* Itinerary / Rundown Acara (Sage Watercolor Wash seperti foto referensi) */}
            {itinerary.length > 0 && (
              <div className="mt-12 rounded-3xl border border-[#D7DFCE] bg-[#E7ECE2]/80 px-6 py-10 shadow-sm sm:px-10">
                <div className="text-center">
                  <p className="text-xs font-semibold tracking-[0.28em] text-[#6E7F5E] uppercase">
                    Susunan Kegiatan
                  </p>
                  <h3 className="font-serif-editorial mt-1 text-2xl font-semibold text-[#3B4430] sm:text-3xl">
                    Itinerary Acara
                  </h3>
                </div>

                <div className="relative mx-auto mt-8 max-w-md space-y-6 before:absolute before:top-3 before:bottom-3 before:left-[56px] before:w-px before:bg-[#3B4430]/25">
                  {itinerary.map((item) => (
                    <div
                      key={item.id}
                      className="relative flex items-center gap-5"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#3B4430]/20 bg-[#FAF8F3] shadow-xs">
                        {getItineraryIcon(item.iconKey)}
                      </div>
                      <span className="relative z-10 h-2.5 w-2.5 shrink-0 rounded-full bg-[#3B4430]" />
                      <div className="rounded-2xl bg-[#FAF8F3]/85 px-4 py-2.5 shadow-xs flex-1">
                        <p className="text-xs font-semibold tracking-wider text-[#6E7F5E]">
                          {item.timeLabel}
                        </p>
                        <p className="font-serif-editorial text-lg font-semibold text-[#2A2F24]">
                          {item.title}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 5. GALLERY PRE-WEDDING SECTION */}
          <section
            id="galeri"
            className="reveal-on-scroll mx-auto max-w-4xl px-5 py-14"
          >
            <div className="text-center">
              <BotanicalDivider />
              <p className="mt-2 text-xs font-semibold tracking-[0.28em] text-[#6E7F5E] uppercase">
                Momen Indah
              </p>
              <h2 className="font-serif-editorial mt-1 text-3xl font-semibold text-[#3B4430] sm:text-4xl">
                Galeri Pre-Wedding
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-2 md:gap-5">
              {gallery.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative cursor-pointer overflow-hidden rounded-2xl border border-[#DFD7C4] bg-[#F4EFE6] text-left shadow-sm transition-all duration-200 hover:shadow-md"
                >
                  <img
                    src={photo.imageUrl}
                    alt={photo.caption || `Momen Pre-Wedding ${idx + 1}`}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {photo.caption && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2A3122]/75 via-[#2A3122]/30 to-transparent px-3.5 py-3 text-xs font-medium text-[#FAF8F3]">
                      {photo.caption}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* 6. AMPLOP DIGITAL SECTION */}
          {gifts.length > 0 && (
            <section
              id="amplop"
              className="reveal-on-scroll mx-auto max-w-3xl px-5 py-12 text-center"
            >
              <div className="rounded-3xl border border-[#DFD7C4] bg-[#F4EFE6]/80 px-6 py-9 shadow-sm">
                <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E7ECE2] text-[#3B4430]">
                  <Gift className="h-5 w-5" />
                </span>
                <h2 className="font-serif-editorial mt-3 text-3xl font-semibold text-[#3B4430]">
                  Amplop Digital
                </h2>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#555D4B]">
                  Doa restu Bapak/Ibu/Saudara/i merupakan karunia yang sangat
                  berarti bagi kami. Namun apabila hendak memberikan tanda
                  kasih, dapat melalui rekening berikut:
                </p>

                <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {gifts.map((gift) => (
                    <div
                      key={gift.id}
                      className="flex flex-col items-center justify-between rounded-2xl border border-[#DFD7C4] bg-white p-5 shadow-xs"
                    >
                      <div>
                        <p className="text-xs font-bold tracking-widest text-[#6E7F5E] uppercase">
                          {gift.bankName}
                        </p>
                        <p className="font-serif-editorial mt-2 text-2xl font-bold tracking-wide text-[#2A2F24]">
                          {gift.accountNumber}
                        </p>
                        <p className="mt-1 text-xs text-[#5B6350]">
                          a.n. {gift.accountHolder}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyAccount(gift)}
                        className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#3B4430] px-4 py-2 text-xs font-semibold text-[#FAF8F3] transition-all hover:bg-[#2A3122]"
                      >
                        {copiedId === gift.id ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Tersalin
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Salin Nomor
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 7. GUESTBOOK / FORM RSVP LANGSUNG KE NEON & WHATSAPP */}
          <section
            id="rsvp"
            className="reveal-on-scroll mx-auto max-w-3xl px-5 py-14"
          >
            <div className="text-center">
              <BotanicalDivider />
              <p className="mt-2 text-xs font-semibold tracking-[0.28em] text-[#6E7F5E] uppercase">
                Konfirmasi &amp; Doa Restu
              </p>
              <h2 className="font-serif-editorial mt-1 text-3xl font-semibold text-[#3B4430] sm:text-4xl">
                RSVP &amp; Buku Tamu
              </h2>
            </div>

            {/* Form RSVP */}
            <form
              onSubmit={handleSubmitRsvp}
              className="mt-8 space-y-4 rounded-3xl border border-[#DFD7C4] bg-white/90 p-6 shadow-sm sm:p-8"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold tracking-wider text-[#3B4430] uppercase">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Contoh: Bapak Budi Santoso"
                    className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-4 py-2.5 text-sm text-[#2A2F24] outline-none transition focus:border-[#3B4430] focus:ring-2 focus:ring-[#3B4430]/15"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold tracking-wider text-[#3B4430] uppercase">
                    Asal / Hubungan
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="Contoh: Teman Kuliah / Purwokerto"
                    className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-4 py-2.5 text-sm text-[#2A2F24] outline-none transition focus:border-[#3B4430] focus:ring-2 focus:ring-[#3B4430]/15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold tracking-wider text-[#3B4430] uppercase">
                    Konfirmasi Kehadiran *
                  </label>
                  <select
                    value={attendance}
                    onChange={(e) =>
                      setAttendance(
                        e.target.value as "hadir" | "ragu" | "tidak_hadir"
                      )
                    }
                    className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-4 py-2.5 text-sm text-[#2A2F24] outline-none transition focus:border-[#3B4430] focus:ring-2 focus:ring-[#3B4430]/15"
                  >
                    <option value="hadir">InsyaAllah Hadir</option>
                    <option value="ragu">Masih Ragu</option>
                    <option value="tidak_hadir">
                      Maaf, Berhalangan Hadir
                    </option>
                  </select>
                </div>

                {attendance === "hadir" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold tracking-wider text-[#3B4430] uppercase">
                      Jumlah Tamu
                    </label>
                    <select
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-4 py-2.5 text-sm text-[#2A2F24] outline-none transition focus:border-[#3B4430] focus:ring-2 focus:ring-[#3B4430]/15"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} Orang
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wider text-[#3B4430] uppercase">
                  Ucapan &amp; Doa Restu *
                </label>
                <textarea
                  required
                  minLength={2}
                  maxLength={500}
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tuliskan doa dan ucapan hangat untuk kedua mempelai..."
                  className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-4 py-2.5 text-sm text-[#2A2F24] outline-none transition focus:border-[#3B4430] focus:ring-2 focus:ring-[#3B4430]/15"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-[#E7ECE2]/60 px-3.5 py-2.5 text-xs text-[#3B4430]">
                <input
                  type="checkbox"
                  checked={alsoOpenWa}
                  onChange={(e) => setAlsoOpenWa(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#3B4430]"
                />
                <span>
                  Sekaligus kirim konfirmasi RSVP langsung ke{" "}
                  <strong>WhatsApp</strong> setelah tersimpan
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3B4430] px-6 py-3.5 text-sm font-semibold tracking-wider text-[#FAF8F3] shadow-md transition-all hover:bg-[#2A3122] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting
                  ? "Menyimpan Konfirmasi..."
                  : alsoOpenWa
                  ? "Simpan & Kirim ke WhatsApp"
                  : "Kirim Ucapan & RSVP"}
              </button>
            </form>

            {/* Filter & Daftar Ucapan dari Database */}
            <div className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[#3B4430]">
                  Ucapan &amp; Doa ({totalWishes})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { key: "", label: "Semua" },
                    { key: "hadir", label: "Hadir" },
                    { key: "ragu", label: "Ragu" },
                    { key: "tidak_hadir", label: "Berhalangan" },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => {
                        setFilterAttendance(tab.key);
                        handleLoadWishes(0, tab.key, false);
                      }}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all ${
                        filterAttendance === tab.key
                          ? "bg-[#3B4430] text-[#FAF8F3]"
                          : "border border-[#D4CCB8] bg-white text-[#3B4430] hover:bg-[#E7ECE2]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {wishes.length === 0 ? (
                  <div className="rounded-2xl border border-[#E5DEC9] bg-white/70 p-6 text-center text-sm text-[#6E7F5E]">
                    Belum ada ucapan pada kategori ini. Jadilah yang pertama
                    mengirim doa!
                  </div>
                ) : (
                  wishes.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-2xl border border-[#E5DEC9] bg-white/85 p-4 shadow-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-semibold text-[#2A2F24]">
                            {w.guestName}
                          </span>
                          {w.origin && (
                            <span className="ml-2 text-xs text-[#758467]">
                              • {w.origin}
                            </span>
                          )}
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            w.attendance === "hadir"
                              ? "bg-[#E7ECE2] text-[#3B4430]"
                              : w.attendance === "ragu"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-stone-200 text-stone-700"
                          }`}
                        >
                          {w.attendance === "hadir"
                            ? `Hadir (${w.guestCount})`
                            : w.attendance === "ragu"
                            ? "Masih Ragu"
                            : "Berhalangan"}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#434B3A]">
                        {w.message}
                      </p>
                      <p className="mt-2 text-[11px] text-[#8E9683]">
                        {w.rsvpCode}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {wishes.length < totalWishes && (
                <div className="mt-5 text-center">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={() =>
                      handleLoadWishes(wishes.length, filterAttendance, true)
                    }
                    className="cursor-pointer rounded-full border border-[#3B4430]/30 bg-white px-6 py-2 text-xs font-semibold text-[#3B4430] transition-all hover:bg-[#3B4430] hover:text-[#FAF8F3] disabled:opacity-50"
                  >
                    {loadingMore ? "Memuat..." : "Muat Ucapan Lainnya"}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* 8. CLOSING SECTION */}
          <section className="reveal-on-scroll mx-auto max-w-2xl px-5 pt-8 pb-6 text-center">
            <BotanicalDivider />
            <p className="mt-4 text-sm leading-relaxed text-[#555D4B]">
              {settings.closingText}
            </p>
            <p className="font-script mt-4 text-4xl text-[#3B4430]">
              {settings.groomNickname} &amp; {settings.brideNickname}
            </p>

            <div className="botanical-photo-frame mx-auto mt-7 max-w-md border border-[#E5DEC9]">
              <img
                src={settings.closingPhoto}
                alt="Foto Penutup Mempelai"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="mt-8 text-xs text-[#8E9683]">
              <Link
                href="/admin"
                className="underline decoration-[#C2B298] underline-offset-4 hover:text-[#3B4430]"
              >
                Kelola Konten &amp; Tamu (Admin)
              </Link>
            </div>
          </section>
        </main>
      )}

      {/* ==================== LIGHTBOX GALLERY MODAL ==================== */}
      {lightboxIndex !== null && gallery[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C2117]/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            aria-label="Tutup Galeri"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 cursor-pointer rounded-full bg-white/15 p-2.5 text-white transition hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            aria-label="Foto Sebelumnya"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex(
                (lightboxIndex - 1 + gallery.length) % gallery.length
              );
            }}
            className="mr-2 cursor-pointer rounded-full bg-white/15 p-2 text-white transition hover:bg-white/25 sm:mr-4"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div
            className="max-h-[82vh] max-w-2xl overflow-hidden rounded-2xl bg-[#FAF8F3] p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={gallery[lightboxIndex].imageUrl}
              alt={gallery[lightboxIndex].caption || "Foto Pre-Wedding"}
              className="max-h-[70vh] w-full rounded-xl object-contain"
            />
            {gallery[lightboxIndex].caption && (
              <p className="py-2.5 text-center text-sm font-medium text-[#3B4430]">
                {gallery[lightboxIndex].caption}
              </p>
            )}
          </div>

          <button
            type="button"
            aria-label="Foto Berikutnya"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((lightboxIndex + 1) % gallery.length);
            }}
            className="ml-2 cursor-pointer rounded-full bg-white/15 p-2 text-white transition hover:bg-white/25 sm:ml-4"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}

      {/* ==================== FLOATING CONTROLS (MUSIC, WA-BUBBLE, BOTTOM NAV) ==================== */}
      {isOpened && (
        <>
          {/* Tombol Kontrol Musik Latar */}
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isPlaying ? "Jeda Musik" : "Putar Musik"}
            className="fixed bottom-20 left-4 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#D4CCB8] bg-[#FAF8F3]/95 text-[#3B4430] shadow-lg backdrop-blur-md transition-all hover:scale-105"
          >
            {isPlaying ? (
              <Music className="spin-slow h-5 w-5" />
            ) : (
              <Pause className="h-5 w-5" />
            )}
          </button>

          {/* Balon Pesan WhatsApp (wa-bubble) */}
          <div className="wa-bubble fixed right-4 bottom-20 z-40 flex flex-col items-end gap-2">
            {waBubbleOpen && (
              <div className="w-64 rounded-2xl border border-[#D4CCB8] bg-[#FAF8F3] p-4 shadow-xl">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-[#3B4430]">
                    Pesan Cepat WhatsApp
                  </p>
                  <button
                    type="button"
                    aria-label="Tutup Balon Pesan"
                    onClick={() => setWaBubbleOpen(false)}
                    className="cursor-pointer text-[#758467] hover:text-[#2A2F24]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4A5240]">
                  {settings.waBubbleText}
                </p>
                <a
                  href={buildWhatsappUrl(
                    `Halo ${settings.groomNickname} & ${settings.brideNickname}, saya ingin menanyakan seputar acara pernikahan Anda.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#3B4430] px-4 py-2 text-xs font-semibold text-[#FAF8F3] transition hover:bg-[#2A3122]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Buka WhatsApp
                </a>
              </div>
            )}

            <button
              type="button"
              onClick={() => setWaBubbleOpen((v) => !v)}
              aria-label="Balon Pesan WhatsApp"
              className="wa-bubble-float flex cursor-pointer items-center gap-2 rounded-full bg-[#3B4430] px-4 py-2.5 text-xs font-semibold text-[#FAF8F3] shadow-lg transition hover:bg-[#2A3122]"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Chat Mempelai</span>
            </button>
          </div>

          {/* Navigasi Bawah Tetap Terlihat (Floating Bottom Menu) */}
          <nav
            aria-label="Navigasi Undangan"
            className="fixed bottom-3 left-1/2 z-40 flex w-[94%] max-w-md -translate-x-1/2 items-center justify-around rounded-full border border-[#D4CCB8] bg-[#FAF8F3]/95 px-2 py-1.5 shadow-xl backdrop-blur-md"
          >
            {[
              { id: "mempelai", label: "Mempelai", icon: Users },
              { id: "acara", label: "Acara", icon: Calendar },
              { id: "galeri", label: "Galeri", icon: Images },
              { id: "amplop", label: "Amplop", icon: Gift },
              { id: "rsvp", label: "RSVP", icon: MessageCircle },
            ].map((nav) => {
              const Icon = nav.icon;
              const active = activeNav === nav.id;
              return (
                <a
                  key={nav.id}
                  href={`#${nav.id}`}
                  onClick={() => setActiveNav(nav.id)}
                  className={`flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] font-semibold transition-all sm:px-4 sm:text-[11px] ${
                    active
                      ? "bg-[#3B4430] text-[#FAF8F3] shadow-xs"
                      : "text-[#5B6350] hover:text-[#3B4430]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{nav.label}</span>
                </a>
              );
            })}
          </nav>
        </>
      )}
    </div>
  );
}

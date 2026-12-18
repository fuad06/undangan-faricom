"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Gift,
  Heart,
  Images,
  Link2,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  Save,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import type {
  DigitalGift,
  GalleryPhoto,
  GuestInvitation,
  ItineraryItem,
  RsvpWish,
  WeddingEvent,
  WeddingSettings,
} from "@/db/schema";

interface RsvpStats {
  hadirCount: number;
  hadirGuests: number;
  raguCount: number;
  tidakHadirCount: number;
  totalWishes: number;
}

type TabKey = "rsvp" | "mempelai" | "acara" | "galeri" | "tamu";

export function AdminDashboardClient({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<TabKey>("rsvp");
  const [loading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [settings, setSettings] = useState<WeddingSettings | null>(null);
  const [events, setEvents] = useState<WeddingEvent[]>([]);
  const [itinerary, setItinerary] = useState<ItineraryItem[]>([]);
  const [gallery, setGallery] = useState<GalleryPhoto[]>([]);
  const [gifts, setGifts] = useState<DigitalGift[]>([]);
  const [guests, setGuests] = useState<GuestInvitation[]>([]);

  // RSVP backend search, filter & pagination
  const [rsvps, setRsvps] = useState<RsvpWish[]>([]);
  const [rsvpTotal, setRsvpTotal] = useState(0);
  const [rsvpStats, setRsvpStats] = useState<RsvpStats>({
    hadirCount: 0,
    hadirGuests: 0,
    raguCount: 0,
    tidakHadirCount: 0,
    totalWishes: 0,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [attendanceFilter, setAttendanceFilter] = useState("");
  const [pageOffset, setPageOffset] = useState(0);

  // Add forms
  const [newItineraryTime, setNewItineraryTime] = useState("");
  const [newItineraryTitle, setNewItineraryTitle] = useState("");
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [newPhotoCaption, setNewPhotoCaption] = useState("");
  const [newBankName, setNewBankName] = useState("");
  const [newAccountNo, setNewAccountNo] = useState("");
  const [newAccountHolder, setNewAccountHolder] = useState("");
  const [newGuestName, setNewGuestName] = useState("");
  const [newGuestWa, setNewGuestWa] = useState("");
  const [copiedGuestId, setCopiedGuestId] = useState<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((p) => (p === msg ? null : p)), 3000);
  };

  useEffect(() => {
    if (!authenticated) return;
    let active = true;

    async function loadInitial() {
      try {
        const [adminRes, rsvpRes] = await Promise.all([
          fetch("/api/admin/data"),
          fetch("/api/rsvp?limit=10&offset=0"),
        ]);
        if (!active) return;

        if (adminRes.status === 401) {
          setAuthenticated(false);
          return;
        }
        const adminJson = await adminRes.json();
        if (active) {
          setSettings(adminJson.settings ?? null);
          setEvents(adminJson.events ?? []);
          setItinerary(adminJson.itinerary ?? []);
          setGallery(adminJson.gallery ?? []);
          setGifts(adminJson.gifts ?? []);
          setGuests(adminJson.guests ?? []);
        }

        const rsvpJson = await rsvpRes.json();
        if (active && rsvpRes.ok) {
          setRsvps(rsvpJson.items ?? []);
          setRsvpTotal(rsvpJson.total ?? 0);
          if (rsvpJson.stats) setRsvpStats(rsvpJson.stats);
        }
      } catch {
        if (active) showToast("Gagal memuat data admin.");
      }
    }

    void loadInitial();
    return () => {
      active = false;
    };
  }, [authenticated]);

  const fetchRsvps = async (
    search = searchQuery,
    att = attendanceFilter,
    offset = pageOffset
  ) => {
    try {
      const params = new URLSearchParams({
        limit: "10",
        offset: String(offset),
      });
      if (search.trim()) params.set("search", search.trim());
      if (att) params.set("attendance", att);
      const res = await fetch(`/api/rsvp?${params.toString()}`);
      const json = await res.json();
      if (res.ok) {
        setRsvps(json.items ?? []);
        setRsvpTotal(json.total ?? 0);
        if (json.stats) setRsvpStats(json.stats);
      }
    } catch {
      showToast("Gagal memuat daftar RSVP.");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error || "Login gagal.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
    } catch {
      setLoginError("Gagal menghubungi server.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const callAdminMutate = async (payload: Record<string, unknown>) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/data", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Gagal menyimpan perubahan.");
        return null;
      }
      return json;
    } catch {
      showToast("Koneksi bermasalah saat menyimpan.");
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await callAdminMutate({
      action: "update_settings",
      settings,
    });
    if (res?.settings) {
      setSettings(res.settings);
      showToast("Data mempelai, musik & pengaturan berhasil disimpan!");
    }
  };

  const handleSaveEvents = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await callAdminMutate({ action: "update_events", events });
    if (res?.events) {
      setEvents(res.events);
      showToast("Detail acara & Google Maps berhasil diperbarui!");
    }
  };

  const handleAddItinerary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItineraryTime.trim() || !newItineraryTitle.trim()) return;
    const res = await callAdminMutate({
      action: "add_itinerary",
      timeLabel: newItineraryTime,
      title: newItineraryTitle,
      sortOrder: itinerary.length + 1,
    });
    if (res?.item) {
      setItinerary((prev) => [...prev, res.item]);
      setNewItineraryTime("");
      setNewItineraryTitle("");
      showToast("Rundown ditambahkan.");
    }
  };

  const handleDeleteItinerary = async (id: number) => {
    const res = await callAdminMutate({ action: "delete_itinerary", id });
    if (res?.ok) {
      setItinerary((prev) => prev.filter((i) => i.id !== id));
      showToast("Rundown dihapus.");
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await callAdminMutate({
      action: "add_gallery",
      imageUrl: newPhotoUrl,
      caption: newPhotoCaption,
      sortOrder: gallery.length + 1,
    });
    if (res?.item) {
      setGallery((prev) => [...prev, res.item]);
      setNewPhotoUrl("");
      setNewPhotoCaption("");
      showToast("Foto galeri ditambahkan.");
    }
  };

  const handleDeletePhoto = async (id: number) => {
    const res = await callAdminMutate({ action: "delete_gallery", id });
    if (res?.ok) {
      setGallery((prev) => prev.filter((p) => p.id !== id));
      showToast("Foto dihapus.");
    }
  };

  const handleAddGift = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await callAdminMutate({
      action: "add_gift",
      bankName: newBankName,
      accountNumber: newAccountNo,
      accountHolder: newAccountHolder,
      sortOrder: gifts.length + 1,
    });
    if (res?.item) {
      setGifts((prev) => [...prev, res.item]);
      setNewBankName("");
      setNewAccountNo("");
      setNewAccountHolder("");
      showToast("Rekening amplop digital ditambahkan.");
    }
  };

  const handleDeleteGift = async (id: number) => {
    const res = await callAdminMutate({ action: "delete_gift", id });
    if (res?.ok) {
      setGifts((prev) => prev.filter((g) => g.id !== id));
      showToast("Rekening dihapus.");
    }
  };

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await callAdminMutate({
      action: "add_guest",
      guestName: newGuestName,
      whatsappNumber: newGuestWa,
    });
    if (res?.item) {
      setGuests((prev) => [res.item, ...prev]);
      setNewGuestName("");
      setNewGuestWa("");
      showToast("Link tamu berhasil dibuat!");
    }
  };

  const handleDeleteGuest = async (id: number) => {
    const res = await callAdminMutate({ action: "delete_guest", id });
    if (res?.ok) {
      setGuests((prev) => prev.filter((g) => g.id !== id));
      showToast("Data tamu dihapus.");
    }
  };

  const handleDeleteRsvp = async (id: number) => {
    const res = await callAdminMutate({ action: "delete_rsvp", id });
    if (res?.ok) {
      fetchRsvps(searchQuery, attendanceFilter, pageOffset);
      showToast("Data RSVP dihapus.");
    }
  };

  const getInvitationLink = (guestName: string) => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/?to=${encodeURIComponent(guestName)}`;
  };

  const handleCopyGuestInvite = async (guest: GuestInvitation) => {
    const link = getInvitationLink(guest.guestName);
    const couple = settings
      ? `${settings.groomNickname} & ${settings.brideNickname}`
      : "Kami";
    const text =
      `Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\n` +
      `Kepada Yth. ${guest.guestName},\n` +
      `Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan ${couple}.\n\n` +
      `Silakan buka undangan digital kami melalui tautan berikut:\n${link}\n\n` +
      `Merupakan suatu kehormatan apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedGuestId(guest.id);
      showToast(`Pesan undangan untuk ${guest.guestName} disalin!`);
      window.setTimeout(() => setCopiedGuestId(null), 2200);
    } catch {
      showToast("Gagal menyalin pesan.");
    }
  };

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F3] px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-3xl border border-[#DFD7C4] bg-white p-7 shadow-sm"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E7ECE2] text-[#3B4430]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-serif-editorial mt-4 text-center text-2xl font-semibold text-[#3B4430]">
            Admin Undangan Digital
          </h1>
          <p className="mt-1 text-center text-xs text-[#6E7F5E]">
            Masukkan kata sandi admin untuk mengelola konten &amp; tamu.
          </p>

          <div className="mt-6">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Kata Sandi Admin"
              className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-4 py-2.5 text-sm outline-none focus:border-[#3B4430] focus:ring-2 focus:ring-[#3B4430]/15"
            />
          </div>

          {loginError && (
            <p className="mt-2 text-center text-xs font-medium text-red-600">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="mt-4 w-full cursor-pointer rounded-full bg-[#3B4430] py-2.5 text-sm font-semibold text-[#FAF8F3] transition hover:bg-[#2A3122] disabled:opacity-60"
          >
            {loggingIn ? "Memeriksa..." : "Masuk Dashboard"}
          </button>

          <div className="mt-5 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E7F5E] hover:text-[#3B4430]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Undangan
            </Link>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F3] pb-16 text-[#2A2F24]">
      {toast && (
        <div className="fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#3B4430] px-5 py-2 text-xs font-medium text-[#FAF8F3] shadow-lg">
          {toast}
        </div>
      )}

      {/* Top Header */}
      <header className="border-b border-[#E5DEC9] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4CCB8] px-3.5 py-1.5 text-xs font-medium text-[#3B4430] hover:bg-[#E7ECE2]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Lihat Undangan
            </Link>
            <h1 className="font-serif-editorial text-xl font-semibold text-[#3B4430] sm:text-2xl">
              Dashboard Pengelola Undangan
            </h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3">
          {[
            { key: "rsvp" as TabKey, label: "Statistik & RSVP", icon: MessageCircle },
            { key: "mempelai" as TabKey, label: "Mempelai, Quote & Musik", icon: Heart },
            { key: "acara" as TabKey, label: "Acara, Maps & Rundown", icon: Calendar },
            { key: "galeri" as TabKey, label: "Galeri & Amplop", icon: Images },
            { key: "tamu" as TabKey, label: "Generator Link Tamu", icon: Link2 },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeTab === tab.key
                    ? "bg-[#3B4430] text-[#FAF8F3]"
                    : "border border-[#DFD7C4] bg-[#FAF8F3] text-[#3B4430] hover:bg-[#E7ECE2]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6">
        {loading && !settings ? (
          <p className="py-12 text-center text-sm text-[#6E7F5E]">
            Memuat data dari Neon PostgreSQL...
          </p>
        ) : null}

        {/* TAB 1: STATISTIK & RSVP */}
        {activeTab === "rsvp" && (
          <div className="space-y-6">
            {/* Grid 2-4 Kolom Kompak */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              <div className="rounded-2xl border border-[#DFD7C4] bg-white p-4 shadow-xs">
                <p className="text-xs font-medium text-[#6E7F5E]">
                  Konfirmasi Hadir
                </p>
                <p className="font-serif-editorial mt-1 text-3xl font-bold text-[#3B4430]">
                  {rsvpStats.hadirCount}
                </p>
                <p className="mt-0.5 text-[11px] text-[#758467]">
                  Total {rsvpStats.hadirGuests} kursi/tamu
                </p>
              </div>
              <div className="rounded-2xl border border-[#DFD7C4] bg-white p-4 shadow-xs">
                <p className="text-xs font-medium text-[#6E7F5E]">Masih Ragu</p>
                <p className="font-serif-editorial mt-1 text-3xl font-bold text-amber-700">
                  {rsvpStats.raguCount}
                </p>
                <p className="mt-0.5 text-[11px] text-[#758467]">Konfirmasi</p>
              </div>
              <div className="rounded-2xl border border-[#DFD7C4] bg-white p-4 shadow-xs">
                <p className="text-xs font-medium text-[#6E7F5E]">
                  Berhalangan
                </p>
                <p className="font-serif-editorial mt-1 text-3xl font-bold text-stone-600">
                  {rsvpStats.tidakHadirCount}
                </p>
                <p className="mt-0.5 text-[11px] text-[#758467]">Konfirmasi</p>
              </div>
              <div className="rounded-2xl border border-[#DFD7C4] bg-white p-4 shadow-xs">
                <p className="text-xs font-medium text-[#6E7F5E]">
                  Total Ucapan
                </p>
                <p className="font-serif-editorial mt-1 text-3xl font-bold text-[#3B4430]">
                  {rsvpStats.totalWishes}
                </p>
                <p className="mt-0.5 text-[11px] text-[#758467]">
                  Tersimpan di Neon DB
                </p>
              </div>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#DFD7C4] bg-white p-4">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#758467]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setPageOffset(0);
                      fetchRsvps(searchQuery, attendanceFilter, 0);
                    }
                  }}
                  placeholder="Cari nama tamu, kode RSVP, asal, atau ucapan..."
                  className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] py-2 pr-3 pl-9 text-sm outline-none focus:border-[#3B4430]"
                />
              </div>

              <select
                value={attendanceFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setAttendanceFilter(val);
                  setPageOffset(0);
                  fetchRsvps(searchQuery, val, 0);
                }}
                className="rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm outline-none"
              >
                <option value="">Semua Status</option>
                <option value="hadir">Hadir</option>
                <option value="ragu">Masih Ragu</option>
                <option value="tidak_hadir">Berhalangan</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setPageOffset(0);
                  fetchRsvps(searchQuery, attendanceFilter, 0);
                }}
                className="cursor-pointer rounded-xl bg-[#3B4430] px-4 py-2 text-xs font-semibold text-[#FAF8F3] hover:bg-[#2A3122]"
              >
                Cari
              </button>
            </div>

            {/* Tabel RSVP Responsif */}
            <div className="overflow-x-auto rounded-2xl border border-[#DFD7C4] bg-white shadow-xs">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead className="border-b border-[#E5DEC9] bg-[#F4EFE6] text-[11px] uppercase tracking-wider text-[#3B4430]">
                  <tr>
                    <th className="px-4 py-3">Kode &amp; Tamu</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Ucapan &amp; Doa</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE9DA]">
                  {rsvps.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-sm text-[#758467]"
                      >
                        Tidak ada data RSVP yang cocok.
                      </td>
                    </tr>
                  ) : (
                    rsvps.map((r) => (
                      <tr key={r.id} className="hover:bg-[#FAF8F3]">
                        <td className="px-4 py-3 align-top">
                          <p className="font-semibold text-[#2A2F24]">
                            {r.guestName}
                          </p>
                          <p className="text-[11px] text-[#758467]">
                            {r.rsvpCode}
                            {r.origin ? ` • ${r.origin}` : ""}
                          </p>
                        </td>
                        <td className="px-4 py-3 align-top whitespace-nowrap">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              r.attendance === "hadir"
                                ? "bg-[#E7ECE2] text-[#3B4430]"
                                : r.attendance === "ragu"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-stone-200 text-stone-700"
                            }`}
                          >
                            {r.attendance === "hadir"
                              ? `Hadir (${r.guestCount})`
                              : r.attendance === "ragu"
                              ? "Ragu"
                              : "Berhalangan"}
                          </span>
                        </td>
                        <td className="px-4 py-3 align-top text-[#434B3A] max-w-md">
                          {r.message}
                        </td>
                        <td className="px-4 py-3 align-top text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteRsvp(r.id)}
                            className="cursor-pointer rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {rsvpTotal > 10 && (
              <div className="flex items-center justify-between text-xs text-[#5B6350]">
                <span>
                  Menampilkan {pageOffset + 1}–
                  {Math.min(pageOffset + rsvps.length, rsvpTotal)} dari{" "}
                  {rsvpTotal}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={pageOffset === 0}
                    onClick={() => {
                      const next = Math.max(0, pageOffset - 10);
                      setPageOffset(next);
                      fetchRsvps(searchQuery, attendanceFilter, next);
                    }}
                    className="cursor-pointer rounded-full border border-[#D4CCB8] bg-white px-3.5 py-1.5 disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    disabled={pageOffset + 10 >= rsvpTotal}
                    onClick={() => {
                      const next = pageOffset + 10;
                      setPageOffset(next);
                      fetchRsvps(searchQuery, attendanceFilter, next);
                    }}
                    className="cursor-pointer rounded-full border border-[#D4CCB8] bg-white px-3.5 py-1.5 disabled:opacity-40"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MEMPELAI, QUOTE & MUSIK */}
        {activeTab === "mempelai" && settings && (
          <form
            onSubmit={handleSaveSettings}
            className="space-y-6 rounded-3xl border border-[#DFD7C4] bg-white p-6 shadow-xs"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B4430]">
                  Monogram Sampul
                </label>
                <input
                  type="text"
                  value={settings.monogram}
                  onChange={(e) =>
                    setSettings({ ...settings, monogram: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B4430]">
                  Target Countdown (ISO)
                </label>
                <input
                  type="text"
                  value={settings.countdownTarget}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      countdownTarget: e.target.value,
                    })
                  }
                  placeholder="2027-04-18T08:00:00+07:00"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B4430]">
                  Nomor WhatsApp RSVP (628xxx)
                </label>
                <input
                  type="text"
                  value={settings.whatsappNumber}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      whatsappNumber: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-3 rounded-2xl bg-[#FAF8F3] p-4">
                <h3 className="font-semibold text-[#3B4430]">Mempelai Pria</h3>
                <input
                  type="text"
                  value={settings.groomNickname}
                  onChange={(e) =>
                    setSettings({ ...settings, groomNickname: e.target.value })
                  }
                  placeholder="Nama Panggilan"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={settings.groomFullname}
                  onChange={(e) =>
                    setSettings({ ...settings, groomFullname: e.target.value })
                  }
                  placeholder="Nama Lengkap & Gelar"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={settings.groomParents}
                  onChange={(e) =>
                    setSettings({ ...settings, groomParents: e.target.value })
                  }
                  placeholder="Nama Orang Tua"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={settings.groomPhoto}
                  onChange={(e) =>
                    setSettings({ ...settings, groomPhoto: e.target.value })
                  }
                  placeholder="URL Foto Mempelai Pria"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={settings.groomIg}
                  onChange={(e) =>
                    setSettings({ ...settings, groomIg: e.target.value })
                  }
                  placeholder="Instagram (@...)"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-3 rounded-2xl bg-[#FAF8F3] p-4">
                <h3 className="font-semibold text-[#3B4430]">
                  Mempelai Wanita
                </h3>
                <input
                  type="text"
                  value={settings.brideNickname}
                  onChange={(e) =>
                    setSettings({ ...settings, brideNickname: e.target.value })
                  }
                  placeholder="Nama Panggilan"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={settings.brideFullname}
                  onChange={(e) =>
                    setSettings({ ...settings, brideFullname: e.target.value })
                  }
                  placeholder="Nama Lengkap & Gelar"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={settings.brideParents}
                  onChange={(e) =>
                    setSettings({ ...settings, brideParents: e.target.value })
                  }
                  placeholder="Nama Orang Tua"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={settings.bridePhoto}
                  onChange={(e) =>
                    setSettings({ ...settings, bridePhoto: e.target.value })
                  }
                  placeholder="URL Foto Mempelai Wanita"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={settings.brideIg}
                  onChange={(e) =>
                    setSettings({ ...settings, brideIg: e.target.value })
                  }
                  placeholder="Instagram (@...)"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B4430]">
                  URL Foto Sampul Utama
                </label>
                <input
                  type="text"
                  value={settings.heroPhoto}
                  onChange={(e) =>
                    setSettings({ ...settings, heroPhoto: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B4430]">
                  URL Foto Penutup
                </label>
                <input
                  type="text"
                  value={settings.closingPhoto}
                  onChange={(e) =>
                    setSettings({ ...settings, closingPhoto: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B4430]">
                  URL Musik Latar (#myAudio)
                </label>
                <input
                  type="text"
                  value={settings.audioUrl}
                  onChange={(e) =>
                    setSettings({ ...settings, audioUrl: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B4430]">
                  Teks Arab / Kutipan Utama
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={settings.quoteArabic}
                  onChange={(e) =>
                    setSettings({ ...settings, quoteArabic: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[#3B4430]">
                    Terjemahan / Kutipan Mutiara
                  </label>
                  <textarea
                    rows={2}
                    value={settings.quoteText}
                    onChange={(e) =>
                      setSettings({ ...settings, quoteText: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#3B4430]">
                    Sumber Ayat / Kutipan
                  </label>
                  <input
                    type="text"
                    value={settings.quoteSource}
                    onChange={(e) =>
                      setSettings({ ...settings, quoteSource: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B4430]">
                  Teks Balon Pesan (wa-bubble)
                </label>
                <input
                  type="text"
                  value={settings.waBubbleText}
                  onChange={(e) =>
                    setSettings({ ...settings, waBubbleText: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#3B4430] px-6 py-2.5 text-sm font-semibold text-[#FAF8F3] hover:bg-[#2A3122] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Menyimpan..." : "Simpan Pengaturan Mempelai"}
            </button>
          </form>
        )}

        {/* TAB 3: ACARA & RUNDOWN */}
        {activeTab === "acara" && (
          <div className="space-y-8">
            <form
              onSubmit={handleSaveEvents}
              className="space-y-5 rounded-3xl border border-[#DFD7C4] bg-white p-6 shadow-xs"
            >
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#3B4430]">
                Detail Acara (Khajatan, Akad Nikah, Resepsi) &amp; Google Maps
              </h2>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {events.map((ev, index) => (
                  <div
                    key={ev.id}
                    className="space-y-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F3] p-4"
                  >
                    <input
                      type="text"
                      value={ev.title}
                      onChange={(e) => {
                        const copy = [...events];
                        copy[index] = { ...ev, title: e.target.value };
                        setEvents(copy);
                      }}
                      placeholder="Judul Acara"
                      className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm font-semibold"
                    />
                    <input
                      type="text"
                      value={ev.eventDate}
                      onChange={(e) => {
                        const copy = [...events];
                        copy[index] = { ...ev, eventDate: e.target.value };
                        setEvents(copy);
                      }}
                      placeholder="Hari & Tanggal"
                      className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={ev.timeRange}
                      onChange={(e) => {
                        const copy = [...events];
                        copy[index] = { ...ev, timeRange: e.target.value };
                        setEvents(copy);
                      }}
                      placeholder="Waktu (Contoh: 08:00 - 10:00 WIB)"
                      className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={ev.venueName}
                      onChange={(e) => {
                        const copy = [...events];
                        copy[index] = { ...ev, venueName: e.target.value };
                        setEvents(copy);
                      }}
                      placeholder="Nama Tempat / Gedung"
                      className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      value={ev.address}
                      onChange={(e) => {
                        const copy = [...events];
                        copy[index] = { ...ev, address: e.target.value };
                        setEvents(copy);
                      }}
                      placeholder="Alamat Lengkap"
                      className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={ev.mapsUrl}
                      onChange={(e) => {
                        const copy = [...events];
                        copy[index] = { ...ev, mapsUrl: e.target.value };
                        setEvents(copy);
                      }}
                      placeholder="Link Tombol Google Maps"
                      className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={ev.mapsEmbedUrl}
                      onChange={(e) => {
                        const copy = [...events];
                        copy[index] = { ...ev, mapsEmbedUrl: e.target.value };
                        setEvents(copy);
                      }}
                      placeholder="URL Iframe Embed Google Maps"
                      className="w-full rounded-xl border border-[#D4CCB8] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#3B4430] px-6 py-2.5 text-sm font-semibold text-[#FAF8F3] hover:bg-[#2A3122]"
              >
                <Save className="h-4 w-4" />
                Simpan Detail Acara
              </button>
            </form>

            {/* Rundown / Itinerary */}
            <div className="rounded-3xl border border-[#DFD7C4] bg-white p-6 shadow-xs">
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#3B4430]">
                Itinerary / Rundown Acara
              </h2>

              <form
                onSubmit={handleAddItinerary}
                className="mt-4 flex flex-wrap gap-3"
              >
                <input
                  type="text"
                  required
                  value={newItineraryTime}
                  onChange={(e) => setNewItineraryTime(e.target.value)}
                  placeholder="Jam (09:00 WIB)"
                  className="rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={newItineraryTitle}
                  onChange={(e) => setNewItineraryTitle(e.target.value)}
                  placeholder="Nama Kegiatan"
                  className="flex-1 min-w-[200px] rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#3B4430] px-5 py-2 text-xs font-semibold text-[#FAF8F3]"
                >
                  <Plus className="h-4 w-4" />
                  Tambah
                </button>
              </form>

              <div className="mt-4 divide-y divide-[#EFE9DA]">
                {itinerary.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-[#3B4430]">
                        {item.timeLabel}
                      </span>{" "}
                      — <span>{item.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteItinerary(item.id)}
                      className="cursor-pointer rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: GALERI & AMPLOP DIGITAL */}
        {activeTab === "galeri" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Galeri */}
            <div className="rounded-3xl border border-[#DFD7C4] bg-white p-6 shadow-xs">
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#3B4430]">
                Galeri Pre-Wedding
              </h2>
              <form onSubmit={handleAddPhoto} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  placeholder="URL Foto (https://... atau /images/...)"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPhotoCaption}
                    onChange={(e) => setNewPhotoCaption(e.target.value)}
                    placeholder="Keterangan foto (opsional)"
                    className="flex-1 rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#3B4430] px-5 py-2 text-xs font-semibold text-[#FAF8F3]"
                  >
                    <Plus className="h-4 w-4" />
                    Tambah
                  </button>
                </div>
              </form>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {gallery.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative overflow-hidden rounded-2xl border border-[#E5DEC9] bg-[#FAF8F3]"
                  >
                    <img
                      src={photo.imageUrl}
                      alt={photo.caption || "Galeri"}
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeletePhoto(photo.id)}
                      className="absolute top-2 right-2 cursor-pointer rounded-full bg-white/90 p-1.5 text-red-600 shadow hover:bg-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    {photo.caption && (
                      <p className="truncate px-3 py-2 text-xs font-medium text-[#3B4430]">
                        {photo.caption}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Amplop Digital */}
            <div className="rounded-3xl border border-[#DFD7C4] bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2">
                <Gift className="h-5 w-5 text-[#3B4430]" />
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#3B4430]">
                  Amplop Digital / Rekening
                </h2>
              </div>

              <form onSubmit={handleAddGift} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  value={newBankName}
                  onChange={(e) => setNewBankName(e.target.value)}
                  placeholder="Nama Bank / E-Wallet (Contoh: BCA / Dana)"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={newAccountNo}
                  onChange={(e) => setNewAccountNo(e.target.value)}
                  placeholder="Nomor Rekening"
                  className="w-full rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newAccountHolder}
                    onChange={(e) => setNewAccountHolder(e.target.value)}
                    placeholder="Atas Nama Pemilik"
                    className="flex-1 rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#3B4430] px-5 py-2 text-xs font-semibold text-[#FAF8F3]"
                  >
                    <Plus className="h-4 w-4" />
                    Tambah
                  </button>
                </div>
              </form>

              <div className="mt-5 space-y-3">
                {gifts.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center justify-between rounded-2xl border border-[#E5DEC9] bg-[#FAF8F3] p-4"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#6E7F5E] uppercase">
                        {g.bankName}
                      </p>
                      <p className="font-semibold text-[#2A2F24]">
                        {g.accountNumber}
                      </p>
                      <p className="text-xs text-[#5B6350]">
                        a.n. {g.accountHolder}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteGift(g.id)}
                      className="cursor-pointer rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: GENERATOR LINK TAMU */}
        {activeTab === "tamu" && (
          <div className="space-y-6 rounded-3xl border border-[#DFD7C4] bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#3B4430]" />
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#3B4430]">
                Generator Link Tamu Personal (?to=NamaTamu)
              </h2>
            </div>

            <form onSubmit={handleAddGuest} className="flex flex-wrap gap-3">
              <input
                type="text"
                required
                value={newGuestName}
                onChange={(e) => setNewGuestName(e.target.value)}
                placeholder="Nama Tamu (Contoh: Bapak H. Ahmad & Keluarga)"
                className="flex-1 min-w-[220px] rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                value={newGuestWa}
                onChange={(e) => setNewGuestWa(e.target.value)}
                placeholder="No. WA Tamu (opsional, 628xxx)"
                className="w-56 rounded-xl border border-[#D4CCB8] bg-[#FAF8F3] px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#3B4430] px-6 py-2.5 text-xs font-semibold text-[#FAF8F3]"
              >
                <Plus className="h-4 w-4" />
                Buat Link Tamu
              </button>
            </form>

            <div className="space-y-3">
              {guests.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#758467]">
                  Belum ada daftar tamu. Tambahkan nama tamu di atas untuk
                  membuat link undangan personal otomatis!
                </p>
              ) : (
                guests.map((g) => {
                  const inviteLink = getInvitationLink(g.guestName);
                  const couple = settings
                    ? `${settings.groomNickname} & ${settings.brideNickname}`
                    : "Kami";
                  const waMessage =
                    `Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\n` +
                    `Kepada Yth. ${g.guestName},\n` +
                    `Kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan ${couple}.\n\n` +
                    `Buka undangan digital:\n${inviteLink}`;
                  const waHref = g.whatsappNumber
                    ? `https://wa.me/${g.whatsappNumber}?text=${encodeURIComponent(
                        waMessage
                      )}`
                    : `https://wa.me/?text=${encodeURIComponent(waMessage)}`;

                  return (
                    <div
                      key={g.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F3] p-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#2A2F24]">
                          {g.guestName}{" "}
                          <span className="ml-1.5 text-xs font-normal text-[#758467]">
                            ({g.guestCode})
                          </span>
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[#6E7F5E]">
                          {inviteLink}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyGuestInvite(g)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#3B4430]/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#3B4430] hover:bg-[#E7ECE2]"
                        >
                          {copiedGuestId === g.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Disalin
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Salin Pesan
                            </>
                          )}
                        </button>
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#3B4430] px-3.5 py-1.5 text-xs font-semibold text-[#FAF8F3] hover:bg-[#2A3122]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Kirim WA
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteGuest(g.id)}
                          className="cursor-pointer rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

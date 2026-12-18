# Product Requirements Document (PRD) — Undangan Nikah Digital (`faricom`)

> **Status:** Menunggu Persetujuan (`OKE TERAPKAN`)  
> **Mode Setup:** Full Otomatis (Next.js App Router + Neon PostgreSQL Singapore `aws-ap-southeast-1` + Drizzle ORM + GitHub Public `undangan-faricom` + Vercel)

---

## ZONA ATAS: SPESIFIKASI KEBUTUHAN PRODUK (BLUEPRINT AWAL)

### 1. Nama Projek & Problem Statement
- **Nama Projek:** Undangan Nikah Digital (`undangan-faricom`)
- **Target Domain:** `https://faricom.vercel.app` (cadangan: `https://undangan-faricom.vercel.app`)
- **Repositori GitHub:** `fuad06/undangan-faricom` (Public)
- **Masalah yang Diselesaikan:**
  Pasangan membutuhkan undangan pernikahan digital yang elegan, responsif di HP maupun desktop, ringan dibuka oleh tamu, serta terhubung langsung ke database cloud agar konfirmasi kehadiran (RSVP), ucapan doa, data mempelai, jadwal Khajatan–Akad–Resepsi, galeri foto, amplop digital, dan link tamu personal dapat dikelola mandiri kapan saja tanpa mengedit kode.

### 2. Peran Pengguna
1. **Tamu Undangan (Publik):**
   - Membuka sampul undangan personal (`?to=Nama+Tamu`), memutar musik latar otomatis, membaca ayat/kutipan, melihat profil mempelai & orang tua, memeriksa waktu & lokasi acara (Khajatan, Akad Nikah, Resepsi) via Google Maps, melihat galeri pre-wedding, menyalin rekening amplop digital, mengirim RSVP & ucapan ke database maupun WhatsApp, serta menggunakan balon pesan `wa-bubble`.
2. **Admin / Mempelai (`/admin`):**
   - Masuk menggunakan kata sandi admin (`ADMIN_PASSWORD` di environment variable).
   - Mengubah seluruh konten undangan (mempelai, orang tua, quote, URL musik latar, foto hero/mempelai, jadwal Khajatan/Akad/Resepsi, rundown acara, galeri foto, amplop digital, nomor WhatsApp).
   - Membuat link tamu personal (`?to=...`) & share langsung ke WhatsApp.
   - Memantau statistik kehadiran, mencari/menyaring daftar RSVP, serta menghapus ucapan yang tidak pantas.

### 3. Arsitektur & Lingkungan Kerja
- **Framework:** Next.js (App Router, TypeScript, Tailwind CSS)
- **Database Cloud:** Neon PostgreSQL region **Singapore (`aws-ap-southeast-1`)**
- **ORM:** Drizzle ORM (`drizzle-orm` + `@neondatabase/serverless` + `drizzle-kit`)
- **Desain Visual & Gaya (Referensi Foto Botanical Ivory & Sage Olive):**
  - Palet warna kertas gading hangat (`#FAF8F3`, `#F4EFE6`), aksen hijau zaitun/sage (`#3B4430`, `#7D8C6E`), wash cat air sage (`#E7ECE2`), dan teks arang lembut (`#2A2F24`).
  - Tipografi editorial: Kaligrafi skrip (*Great Vibes*) untuk nama mempelai, Serif editorial (*Cormorant Garamond*) untuk judul, monogram (`A | S`), dan blok tanggal, serta *Plus Jakarta Sans* untuk isi & form.
  - Ornamen vektor SVG dedaunan eucalyptus/botanical di sudut halaman, efek sobekan lembut (*soft torn-paper edge*) pada foto hero & penutup, ikon garis minimalis SVG, dan tata letak responsif Mobile-First + rapi di Desktop.
- **Deployment:** GitHub (`fuad06/undangan-faricom`) + Vercel Production (`faricom.vercel.app` / fallback `undangan-faricom.vercel.app`) dengan auto-push skema saat build (`drizzle-kit push --force && next build`).

### 4. Alur Kerja Aplikasi (User Flow)
1. **Tamu Membuka Link Undangan (`/` atau `/?to=Bapak+Ahmad`):**
   - Layar menampilkan **Hero / Cover Undangan** (foto utama, monogram, nama mempelai, tanggal, sapaan nama tamu, tombol **"Buka Undangan"**).
   - Saat tamu klik **"Buka Undangan"**, sampul terbuka mulus, **musik latar (`<audio id="myAudio" loop>`) langsung berputar otomatis**, efek **Bunga Gugur (Falling Petals)** aktif, dan **Floating Bottom Navigation** muncul di bagian bawah layar.
   - Tamu melakukan scroll untuk melihat **Quote/Ayat (QS. Ar-Rum: 21)**, **Profil Mempelai & Orang Tua**, **Countdown Timer**, **Detail Acara (Khajatan, Akad Nikah, Resepsi) + Google Maps**, **Itinerary / Rundown**, **Galeri Pre-Wedding** (dengan lightbox), **Amplop Digital**, serta **Form Guestbook/RSVP**.
   - Semua bagian muncul dengan efek **Animation on Scroll**.
   - Tamu mengisi Form RSVP -> tersimpan ke **Neon PostgreSQL** dengan nomor urut otomatis (`RSVP-YYYYMM-XXX`) & langsung muncul di daftar ucapan (Optimistic UI), sekaligus tersedia tombol/opsi kirim konfirmasi ke **WhatsApp** dan balon chat **`wa-bubble`** mengambang.
2. **Admin Mengelola Undangan (`/admin`):**
   - Admin membuka `/admin`, memasukkan password admin.
   - Admin melihat ringkasan statistik RSVP (Hadir, Total Kursi, Ragu, Tidak Hadir) dalam grid 2–4 kolom.
   - Admin mengubah data mempelai/acara/galeri/amplop/musik atau membuat link tamu personal -> data tersimpan ke Neon dan langsung aktif di halaman publik (`revalidatePath("/")`).

### 5. Desain Basis Data (Neon PostgreSQL Singapore)
Semua tabel dikelola melalui `src/db/schema.ts`:

1. **`wedding_settings`** (Pengaturan utama undangan, 1 baris konfigurasi aktif)
   - `id` (`serial`, PK)
   - `monogram` (`text`, contoh: `"A | S"`)
   - `groom_nickname` (`text`), `groom_fullname` (`text`), `groom_parents` (`text`), `groom_photo` (`text`), `groom_ig` (`text`)
   - `bride_nickname` (`text`), `bride_fullname` (`text`), `bride_parents` (`text`), `bride_photo` (`text`), `bride_ig` (`text`)
   - `hero_photo` (`text`), `closing_photo` (`text`)
   - `audio_url` (`text` — sumber untuk `<audio id="myAudio" loop>`)
   - `quote_arabic` (`text`), `quote_text` (`text`), `quote_source` (`text`)
   - `opening_greeting` (`text`), `closing_text` (`text`)
   - `countdown_target` (`text` — ISO datetime acara utama)
   - `whatsapp_number` (`text` — format `628xxx`), `wa_bubble_text` (`text`)
   - `updated_at` (`timestamp`)
2. **`wedding_events`** (Khajatan, Akad Nikah, Resepsi)
   - `id` (`serial`, PK)
   - `slug` (`text`, unique: `khajatan`, `akad`, `resepsi`)
   - `title` (`text`), `event_date` (`text`), `time_range` (`text`)
   - `venue_name` (`text`), `address` (`text`), `maps_url` (`text`), `maps_embed_url` (`text`)
   - `sort_order` (`integer`)
3. **`itinerary_items`** (Rundown kegiatan acara)
   - `id` (`serial`, PK)
   - `time_label` (`text`), `title` (`text`), `icon_key` (`text`), `sort_order` (`integer`)
4. **`gallery_photos`** (Galeri Pre-Wedding)
   - `id` (`serial`, PK)
   - `image_url` (`text`), `caption` (`text`), `sort_order` (`integer`), `created_at` (`timestamp`)
5. **`digital_gifts`** (Amplop Digital / Rekening & QRIS)
   - `id` (`serial`, PK)
   - `bank_name` (`text`), `account_number` (`text`), `account_holder` (`text`), `gift_type` (`text`), `sort_order` (`integer`)
6. **`rsvp_wishes`** (Guestbook & Konfirmasi Kehadiran)
   - `id` (`serial`, PK)
   - `rsvp_code` (`text`, unique, format sekuensial `RSVP-YYYYMM-XXX`)
   - `guest_name` (`text`), `origin` (`text`)
   - `attendance` (`text`: `hadir` | `ragu` | `tidak_hadir`)
   - `guest_count` (`integer`)
   - `message` (`text`)
   - `sent_via_wa` (`boolean`)
   - `created_at` (`timestamp`)
7. **`guest_invitations`** (Daftar Tamu untuk Generator Link `?to=`)
   - `id` (`serial`, PK)
   - `guest_code` (`text`, unique, format sekuensial `TMU-YYYYMM-XXX`)
   - `guest_name` (`text`), `whatsapp_number` (`text`), `created_at` (`timestamp`)

### 6. Aturan Validasi & Logika Khusus
- **Data Real 100% Database:** Pada inisialisasi pertama (seeding idempoten saat tabel kosong), database diisi template awal bernuansa Islami & Botanical yang rapi dan siap langsung diedit lewat `/admin`. Frontend tidak meng-hardcode data dummy statis.
- **Audio Policy Browser:** `<audio id="myAudio" loop src="...">` dipicu langsung di dalam handler klik tombol `"Buka Undangan"` agar diizinkan kebijakan autoplay browser mobile (iOS Safari & Android Chrome).
- **Penomoran Sekuensial Anti-Tabrakan:** Kode `RSVP-YYYYMM-XXX` dan `TMU-YYYYMM-XXX` dihitung di backend menggunakan `MAX + 1` di dalam transaksi database.
- **Pencarian, Filter & Pagination Backend:** Daftar RSVP/ucapan di publik maupun admin memakai `limit` & `offset` serta query filter/search langsung di SQL Drizzle.
- **Optimistic UI & Failure Recovery:** Tombol kirim RSVP berubah status loading saat submit, dan wajib kembali aktif + menampilkan notifikasi toast kustom jika terjadi error jaringan.
- **Keamanan Admin & Env:** `DATABASE_URL` dan `ADMIN_PASSWORD` disimpan di `.env.local` (UTF-8) dan Vercel Environment Variables, tidak pernah ditulis ke kode frontend.

### 7. Rencana Antarmuka
1. **Halaman Publik (`/`):**
   - **Cover Overlay:** Foto hero tepi lembut, monogram, kutipan pembuka, nama tamu (`?to=`), tombol "Buka Undangan".
   - **Elemen Global:** `<audio id="myAudio" loop>`, Kontrol Musik mengambang, **Efek Bunga Gugur (Falling Petals)**, **Balon Pesan `wa-bubble`**, dan **Floating Bottom Navigation** (Mempelai, Acara, Galeri, Amplop, RSVP).
   - **Seksi 1 — Quote/Ayat:** QS. Ar-Rum: 21 dalam bingkai botanical.
   - **Seksi 2 — Profil Mempelai:** Foto bingkai lingkaran/arch, nama lengkap, nama orang tua (2 kolom di desktop, rapi bertumpuk di mobile).
   - **Seksi 3 — Countdown Timer:** Hitung mundur Hari/Jam/Menit/Detik + blok tanggal editorial.
   - **Seksi 4 — Acara & Google Maps:** 3 kartu acara (**Khajatan**, **Akad Nikah**, **Resepsi**) lengkap dengan waktu, alamat, tombol Google Maps, peta interaktif, dan **Itinerary / Rundown Acara** berlatar sage wash.
   - **Seksi 5 — Galeri Pre-Wedding:** Grid foto responsif + lightbox slider saat diklik.
   - **Seksi 6 — Amplop Digital:** Kartu rekening dengan tombol salin nomor instan.
   - **Seksi 7 — Guestbook & Form RSVP:** Form kehadiran + tombol kirim ke Database & konfirmasi WhatsApp + daftar ucapan dengan tombol "Muat Lebih Banyak".
2. **Halaman Admin (`/admin`):**
   - Layar login passcode admin.
   - Tab/Menu navigasi bersih: *Ringkasan & RSVP*, *Mempelai & Musik*, *Acara & Rundown*, *Galeri & Amplop*, *Generator Link Tamu*.

### 8. Kriteria Pengujian
1. Klik **"Buka Undangan"** -> sampul terbuka, `<audio id="myAudio">` langsung memutar musik, efek bunga gugur berjalan, dan floating bottom menu muncul tetap terlihat saat scroll.
2. Scroll halaman -> setiap bagian muncul dengan animasi scroll yang halus dan nama tamu `?to=Nama+Tamu` tampil akurat di sampul.
3. Kirim RSVP di form -> data tersimpan ke database Neon Singapore dengan kode `RSVP-YYYYMM-XXX`, muncul di daftar ucapan, bertahan setelah refresh halaman, dan tombol WhatsApp / `wa-bubble` membuka chat WA dengan format pesan rapi.
4. Masuk `/admin`, ubah data mempelai/acara/musik/galeri -> perubahan langsung terlihat di halaman utama `/`.
5. `npm run build` berjalan nol error dan website live di Vercel dengan `DATABASE_URL` terhubung ke Neon Singapore.

---

## ZONA BAWAH: MASTER CONTEXT & LOGIKA SISTEM TERKINI (LIVING CONTEXT)
- **Status Arsitektur:** Terimplementasi & lolos `npm run lint` + `npm run build` (Next.js 16.5.3 App Router dengan `cacheComponents: true`).
- **Database Aktif:** Neon PostgreSQL `undangan-faricom-db` di region **Singapore (`aws-ap-southeast-1`)** dengan Drizzle ORM.
- **Skema Aktif:** 7 tabel (`wedding_settings`, `wedding_events`, `itinerary_items`, `gallery_photos`, `digital_gifts`, `rsvp_wishes`, `guest_invitations`) + auto-seeding idempoten di `src/db/seed.ts`.
- **Logika Bisnis Aktif:**
  - Halaman publik `/` menggunakan `<Suspense>` + `connection()` untuk memuat data real dari Neon dan parameter personal `?to=NamaTamu`.
  - Fitur lengkap: Hero Cover + tombol "Buka Undangan" yang otomatis memutar `<audio id="myAudio" loop>`, efek bunga gugur (*Falling Petals*), animasi on scroll (*IntersectionObserver*), Quote QS. Ar-Rum: 21, Profil Mempelai & Orang Tua, Countdown Timer real-time, Detail Acara (Khajatan, Akad Nikah, Resepsi) + Google Maps embed, Itinerary/Rundown, Galeri Pre-Wedding + Lightbox, Amplop Digital, Balon Pesan `wa-bubble`, Floating Bottom Navigation, serta Form RSVP/Guestbook ke Neon DB (`RSVP-YYYYMM-XXX`) & WhatsApp.
  - Halaman `/admin` dilindungi sesi cookie HMAC (`ADMIN_PASSWORD`) untuk mengelola seluruh data undangan, melihat statistik RSVP, moderasi ucapan, dan generator link tamu (`TMU-YYYYMM-XXX`).
- **Log Pembaruan Resmi:**
  - `2026-12-18`: Penyusunan draf awal `prd.md` berdasarkan wawancara ZettBOT & referensi desain *Botanical Ivory & Sage Olive*.
  - `2026-12-18`: Implementasi penuh Next.js + Drizzle ORM + Neon Singapore (`aws-ap-southeast-1`), pembuatan aset gambar & audio lokal, serta verifikasi `npm run lint` dan `npm run build` sukses tanpa error.

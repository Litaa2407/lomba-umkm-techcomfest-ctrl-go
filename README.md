# SuroCraft

**Etalase digital untuk menemukan kerajinan tangan dan pengrajin lokal Surabaya.**

SuroCraft adalah proyek website untuk **TECHCOMFEST 2027** dengan tema *“Champions of the Deep: Pioneer of Ultimate Tech Core”* dan fokus **SDG 8: Decent Work and Economic Growth**. Website ini mengangkat karya handmade dari Surabaya, memperkenalkan cerita para pembuatnya, dan membantu calon pembeli terhubung dengan pengrajin.

- 🌊 **Demo langsung:** _(isi tautan deploy, misalnya `https://surocraft.vercel.app`)_
- 💻 **Repositori:** https://github.com/Litaa2407/lomba-umkm-techcomfest-ctrl-go

> **Status:** Prototipe yang bisa dicoba. Katalog dan direktori pengrajin memakai data publik usaha nyata di Surabaya, sedangkan harga dan angka dampak adalah **ilustrasi**. Login penjual dapat memakai Firebase Authentication, tetapi data toko, produk, dan pengajuan masih disimpan di browser (mode demo, lihat [Batasan prototipe](#batasan-prototipe)).

---

## Daftar isi

- [Coba dalam 2 menit (untuk juri)](#coba-dalam-2-menit-untuk-juri)
- [Masalah dan solusi](#masalah-dan-solusi)
- [Fitur](#fitur)
- [Halaman](#halaman)
- [Teknologi](#teknologi)
- [Menjalankan proyek](#menjalankan-proyek)
- [Konfigurasi Firebase (opsional)](#konfigurasi-firebase-opsional)
- [Deploy ke Vercel](#deploy-ke-vercel)
- [Struktur folder](#struktur-folder)
- [Mengubah data](#mengubah-data)
- [Batasan prototipe](#batasan-prototipe)
- [Pemecahan masalah](#pemecahan-masalah)
- [Tim](#tim)

---

## Coba dalam 2 menit (untuk juri)

Akun demo tersedia otomatis, tanpa perlu mendaftar:

| Peran | Email | Kata sandi |
| --- | --- | --- |
| Admin | `admin@surocraft.id` | `admin123` |
| Penjual | `penjual@surocraft.id` | `penjual123` |

**Alur yang disarankan:**

1. **Sebagai pembeli:** buka beranda → **Kerajinan** → cari atau filter karya → buka detail produk → lihat lokasi pengrajin dan tombol **Pesan atau tanya via WhatsApp**.
2. **Jelajahi pengrajin:** buka **Pengrajin** → pilih toko untuk masuk ke tampilan toko 3D bertema bawah laut.
3. **Sebagai penjual (toko sudah jadi):** buka `/masuk` → masuk dengan akun penjual. Akun ini sudah punya toko aktif fiktif, **Rajut Mungil Demo**, lengkap dengan produk, jadi tidak perlu mengisi data apa pun. Coba kelola **Produk saya** (tambah, ubah, sembunyikan) dan **Profil toko**, lalu lihat hasilnya di katalog.
4. **Sebagai penjual baru (opsional):** daftar akun baru di `/daftar` → isi pengajuan toko 3 langkah (*Profil usaha → Lokasi & kontak → Bukti & contoh produk*) → kirim.
5. **Sebagai admin:** keluar, lalu masuk dengan akun admin → buka **Pengajuan toko** → periksa pengajuan dengan daftar periksa → **Setujui & tayangkan**, **Minta perbaikan**, atau **Tolak**. Setelah disetujui, toko penjual baru aktif dan produknya ikut tampil di katalog.

> Antrean admin sudah berisi satu **pengajuan contoh fiktif** agar alur pemeriksaan bisa langsung dicoba. Toko dan pengajuan demo diberi label *Toko demo* atau *Contoh fiktif*. Tombol **Reset data demo** di halaman admin mengembalikan semua data demo ke awal.

---

## Masalah dan solusi

**Masalah.** Pengrajin lokal bisa memiliki karya berkualitas, tetapi belum tentu mudah ditemukan oleh calon pembeli di luar lingkaran mereka. Selain akses pasar, cerita, proses, dan keterampilan di balik produk juga sering tidak terlihat.

**Solusi.** SuroCraft menggabungkan direktori pengrajin, katalog karya, dan cerita usaha lokal dalam satu website. Pengunjung dapat mencari karya berdasarkan kategori, lokasi, atau kisaran harga, mengenal pembuatnya, lalu menghubungi untuk bertanya atau memesan. Pemilik UMKM dapat mendaftarkan usahanya, dan admin memeriksa setiap pengajuan sebelum tampil.

**Cara kerja:**

1. **Temukan** kerajinan lewat katalog, pencarian, dan filter.
2. **Kenali** pengrajin lewat profil, lokasi, jam buka, dan cerita usahanya.
3. **Hubungi** lewat WhatsApp untuk bertanya atau memesan; pembayaran langsung ke pengrajin tanpa komisi.
4. **Daftarkan usaha** lewat dasbor penjual, lalu tunggu pemeriksaan admin.

### Hubungan dengan SDG 8

SuroCraft mendukung pekerjaan layak dan pertumbuhan ekonomi dengan memberi usaha kreatif lokal ruang untuk ditemukan, menceritakan produknya, dan terhubung dengan pembeli tanpa potongan komisi. Angka dampak yang tampil saat ini adalah **ilustrasi prototipe**, bukan statistik resmi atau hasil pengukuran dampak.

---

## Fitur

**Untuk pembeli**
- Katalog dengan pencarian serta filter kategori, kecamatan, dan kisaran harga.
- Detail produk dengan galeri, peta lokasi, jam buka, proses pembuatan, dan produk serupa.
- Simpan karya favorit di browser.
- Direktori pengrajin dengan tampilan toko 3D bertema bawah laut (Three.js).
- Tautan WhatsApp berisi pesan siap kirim tentang karya yang diminati.

**Untuk penjual (UMKM)**
- Daftar akun, masuk, dan lupa kata sandi (Firebase Authentication bila dikonfigurasi).
- Formulir pengajuan toko 3 langkah dengan validasi, draf otomatis, dan unggah foto.
- Persetujuan sebelum data pemilik dan nomor WhatsApp dibagikan kepada calon pembeli.
- Status pengajuan yang jelas: draf, diperiksa, perlu perbaikan, ditolak, aktif, dinonaktifkan.
- Kelola hingga 30 produk (tambah, ubah, sembunyikan, hapus) dan profil toko.
- Perubahan data sensitif diajukan ulang ke admin sebelum berlaku.

**Untuk admin**
- Antrean pemeriksaan dengan daftar periksa, peta alamat, dan catatan per kolom.
- Setujui, minta perbaikan, atau tolak pengajuan.
- Tinjau perubahan data toko, pantau produk, turunkan atau pulihkan produk, nonaktifkan toko.
- Log tindakan admin.

**Pengalaman**
- Maskot interaktif yang matanya mengikuti kursor sebagai pemandu.
- Animasi transisi halaman, smooth scroll, dan latar laut dalam.
- Responsif, dan menghormati pengaturan *reduce motion* di perangkat.

---

## Halaman

| Rute | Isi |
| --- | --- |
| `/` | Beranda: masalah dan solusi, cara kerja, kategori, pengrajin, dampak SDG 8, ajakan untuk pembeli dan UMKM. |
| `/kerajinan` | Katalog dengan pencarian dan filter. |
| `/kerajinan/:id` | Detail produk, info pengrajin, peta, dan kontak pemesanan. |
| `/pengrajin` | Direktori pengrajin. |
| `/pengrajin/:id` | Profil dan karya pengrajin (toko 3D). |
| `/tentang` | Misi SuroCraft dan kaitannya dengan SDG 8. |
| `/daftar` | Daftar akun penjual. |
| `/masuk` | Masuk sebagai penjual atau admin. |
| `/lupa-password` | Kirim email atur ulang kata sandi (butuh Firebase). |
| `/dasbor` | Dasbor penjual: pengajuan, produk, profil toko. |
| `/admin` | Dasbor admin: pengajuan, perubahan, produk, toko, log. |
| `/admin/pengajuan/:id` | Halaman pemeriksaan satu pengajuan. |

---

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build tool | Vite |
| Routing | React Router (data router + lazy loading per halaman) |
| Styling | Tailwind CSS v4 dan CSS |
| Animasi | Motion, Lenis (smooth scroll) |
| 3D | Three.js (toko pengrajin dan latar laut) |
| Autentikasi | Firebase Authentication (email/password) |
| Penyimpanan demo | `localStorage` (data) dan IndexedDB (foto) |
| Hosting | Vercel |

---

## Menjalankan proyek

### Prasyarat

- **Node.js 24.12 atau lebih baru** (dibutuhkan oleh Firebase SDK). Cek dengan `node -v`.
- **npm** (sudah termasuk dalam Node.js).
- Git.

### Langkah

```bash
# 1. Clone repositori
git clone https://github.com/Litaa2407/lomba-umkm-techcomfest-ctrl-go.git
cd lomba-umkm-techcomfest-ctrl-go

# 2. Pasang dependensi
npm install

# 3. (Opsional) siapkan Firebase, lihat bagian di bawah
cp .env.example .env

# 4. Jalankan server pengembangan
npm run dev
```

Buka alamat yang muncul di terminal, biasanya **http://localhost:5173**.

Tanpa file `.env`, website tetap berjalan penuh dalam mode demo: akun demo dan pendaftaran penjual tersimpan di browser. Hanya fitur kirim email lupa kata sandi yang butuh Firebase.

### Perintah npm

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan dengan hot reload. |
| `npm run build` | Cek tipe TypeScript lalu build produksi ke folder `dist/`. |
| `npm run preview` | Menjalankan hasil build secara lokal untuk dicek sebelum deploy. |
| `npm run lint` | Memeriksa kode dengan ESLint. |

---

## Konfigurasi Firebase (opsional)

Firebase dipakai untuk login penjual dan email lupa kata sandi. Langkah singkatnya:

1. Buat proyek di [Firebase Console](https://console.firebase.google.com/) dan daftarkan aplikasi **Web**.
2. Aktifkan **Authentication → Sign-in method → Email/Password**.
3. Tambahkan `localhost` dan domain deploy di **Authentication → Settings → Authorized domains**.
4. Isi `.env` dengan konfigurasi web aplikasi tersebut:

   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=nama-proyek.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=nama-proyek
   VITE_FIREBASE_APP_ID=...
   ```

5. Jalankan ulang `npm run dev`.

File `.env` tidak ikut ke Git. Jangan pernah menaruh *service account* atau kunci privat di frontend. Panduan lengkap: [docs/firebase-auth.md](docs/firebase-auth.md).

---

## Deploy ke Vercel

1. Import repositori ini di [Vercel](https://vercel.com/new). Framework terdeteksi otomatis sebagai **Vite**.
2. Pastikan pengaturan:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Node.js Version:** 24.x (*Project Settings → Build and Deployment*)
3. Jika memakai Firebase, tambahkan keempat variabel `VITE_FIREBASE_*` di *Project Settings → Environment Variables*, lalu tambahkan domain Vercel ke *Authorized domains* di Firebase.
4. Deploy. File [vercel.json](vercel.json) sudah mengarahkan semua rute ke `index.html` agar halaman seperti `/kerajinan/:id` bisa dibuka langsung.

---

## Struktur folder

```text
├── docs/                    # Panduan Firebase dan wawancara pengrajin
├── public/                  # Favicon dan file statis
├── src/
│   ├── assets/              # Logo dan foto produk
│   ├── components/
│   │   ├── artisans/        # Toko 3D pengrajin (Three.js)
│   │   ├── catalog/         # Kartu produk, pencarian, favorit
│   │   ├── demo/            # Dasbor, wizard pengajuan, kelola toko
│   │   ├── layout/          # Navbar, footer, intro, smooth scroll
│   │   ├── mascot/          # Maskot interaktif
│   │   ├── sections/        # Bagian-bagian beranda
│   │   └── ui/              # Komponen dasar (Button, Card, Input, ...)
│   ├── data/
│   │   ├── products.ts      # Data pengrajin dan produk katalog
│   │   └── artisanStories.ts# Cerita pengrajin (diisi dari wawancara)
│   ├── demo/                # State demo, validasi, Firebase, foto
│   ├── pages/               # Satu file per halaman
│   ├── App.tsx              # Daftar rute
│   └── main.tsx             # Titik masuk aplikasi
├── .env.example             # Contoh variabel Firebase
└── vercel.json              # Rewrite SPA untuk Vercel
```

---

## Mengubah data

- **Produk dan pengrajin:** [src/data/products.ts](src/data/products.ts). Simpan foto di `src/assets/products/`, lalu import di file tersebut.
- **Cerita pengrajin:** [src/data/artisanStories.ts](src/data/artisanStories.ts). Bagian cerita hanya tampil setelah diisi dengan data asli dan disetujui pengrajin. Ikuti [docs/panduan-cerita-pengrajin.md](docs/panduan-cerita-pengrajin.md).
- **Akun demo dan pengajuan contoh:** [src/demo/store.ts](src/demo/store.ts).
- **Toko demo milik akun penjual (termasuk fotonya):** [src/demo/demoShop.ts](src/demo/demoShop.ts). Setelah mengubahnya, naikkan `VERSION` di [src/demo/store.ts](src/demo/store.ts) satu angka supaya semua browser memuat data baru.

---

## Batasan prototipe

Supaya tidak disalahartikan sebagai bug:

- **Data demo tersimpan per browser.** Toko, produk, dan pengajuan disimpan di `localStorage` dan foto di IndexedDB. Pengajuan yang dibuat di satu perangkat tidak terlihat oleh admin di perangkat lain. Membersihkan data browser atau menekan **Reset data demo** memulai dari awal.
- **Firebase hanya untuk autentikasi.** Akun penjual baru dibuat di Firebase bila dikonfigurasi, tetapi data toko belum disinkronkan ke server.
- **Harga dan angka dampak adalah ilustrasi.** Pembeli diminta mengonfirmasi harga final langsung.
- **Cerita pengrajin belum diisi.** Bagian ini menunggu wawancara dan persetujuan dari pengrajin.

**Rencana pengembangan:** basis data bersama (misalnya Cloud Firestore) untuk toko dan pengajuan, nomor WhatsApp langsung per pengrajin, notifikasi status pengajuan, dan pengukuran dampak nyata (jumlah kunjungan dan kontak per pengrajin).

---

## Pemecahan masalah

| Masalah | Solusi |
| --- | --- |
| `Cannot find module 'firebase/app'` saat build | Dependensi belum terpasang lengkap. Jalankan `npm install`. |
| Peringatan `EBADENGINE` saat `npm install` | Versi Node terlalu lama. Pasang Node.js 24.12 atau lebih baru. |
| Halaman 404 saat membuka tautan langsung di hosting | Pastikan `vercel.json` ikut ter-deploy, atau atur rewrite SPA ke `index.html` di hosting lain. |
| Lupa kata sandi menampilkan error pengaturan | Firebase belum dikonfigurasi. Isi `.env` lalu jalankan ulang server. |
| Perubahan `.env` tidak terbaca | Hentikan lalu jalankan ulang `npm run dev`. |
| Data demo kacau atau ingin mulai dari awal | Masuk sebagai admin dan tekan **Reset data demo**. |

---

## Tim

_(isi nama anggota, peran, dan asal institusi)_

| Nama | Peran |
| --- | --- |
| ... | ... |

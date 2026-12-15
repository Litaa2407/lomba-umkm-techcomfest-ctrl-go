# SuroCraft

**Etalase digital untuk menemukan kerajinan tangan dan pengrajin lokal Surabaya.**

SuroCraft adalah proyek website untuk TECHCOMFEST 2027 dengan tema *“Champions of the Deep: Pioneer of Ultimate Tech Core”* dan fokus SDG 8: *Decent Work and Economic Growth*. Website ini mengangkat karya handmade dari Surabaya, memperkenalkan cerita para pembuatnya, dan membantu calon pembeli terhubung langsung dengan pengrajin.

> **Status:** Prototipe frontend. Informasi produk dan pengrajin masih berupa data ilustrasi, belum terhubung ke backend.

## Masalah yang ingin diangkat

Pengrajin lokal bisa memiliki karya berkualitas, tetapi belum tentu mudah ditemukan oleh calon pembeli di luar lingkaran mereka. Selain akses pasar, cerita, proses, dan keterampilan di balik produk juga sering tidak terlihat.

## Solusi yang ditawarkan

SuroCraft menggabungkan direktori pengrajin, katalog karya, dan cerita usaha lokal dalam satu website. Pengunjung dapat mencari karya berdasarkan kategori, lokasi, atau kisaran harga, mengenal pembuatnya, lalu menghubungi pengrajin secara langsung.

## Cara kerja

1. **Temukan** kerajinan lewat katalog, pencarian, dan filter.
2. **Kenali** pengrajin lewat profil, lokasi, jam buka, dan cerita usahanya.
3. **Hubungi langsung** pengrajin untuk bertanya atau memesan.
4. **Daftarkan usaha** lewat formulir yang menyiapkan pesan pendaftaran WhatsApp.

## Halaman utama

| Halaman | Isi |
| --- | --- |
| `/` | Pengenalan SuroCraft, masalah dan solusi, cara kerja, kategori, cerita pengrajin, dampak SDG 8, serta ajakan untuk pembeli dan UMKM. |
| `/kerajinan` | Katalog dengan pencarian dan filter kategori, kecamatan, serta kisaran harga. |
| `/kerajinan/:id` | Detail produk, informasi pengrajin, dan opsi menghubungi untuk pemesanan. |
| `/pengrajin` | Direktori pengrajin lokal. |
| `/pengrajin/:id` | Profil dan karya milik pengrajin. |
| `/tentang` | Penjelasan misi dan kaitan SuroCraft dengan SDG 8. |
| `/daftar` | Formulir pengajuan profil UMKM kerajinan. |

## Fitur yang ditonjolkan

- Direktori khusus usaha dan kerajinan tangan di Surabaya.
- Cerita pengrajin agar nilai dan proses di balik karya ikut dikenal.
- Filter katalog berdasarkan kategori, kecamatan, dan harga.
- Tautan untuk melihat lokasi usaha dan menghubungi pengrajin.
- Formulir pendaftaran dengan pilihan kecamatan, alamat atau tautan Maps, jam buka, serta 1–3 contoh produk.
- Persetujuan sebelum data pemilik dan nomor WhatsApp dibagikan kepada calon pembeli.
- ID pengajuan yang dapat dipakai saat menanyakan status kepada admin.
- Maskot interaktif sebagai pemandu visual website.
- Tampilan responsif dan perhatian pada aksesibilitas.

## Alur pendaftaran UMKM

Formulir membuat ID pengajuan dan menyiapkan draf pesan berisi informasi usaha untuk dibuka di WhatsApp. Karena proyek ini belum memiliki backend maupun nomor admin yang dikonfigurasi, pemilik usaha perlu memilih kontak admin sendiri dan menekan **Kirim** di WhatsApp. Foto produk juga dikirim sebagai lampiran chat.

ID pengajuan hanya dibuat di browser dan belum tersimpan sebagai status online. Pemohon perlu menyimpan ID tersebut untuk menanyakannya kepada admin.

## Hubungan dengan SDG 8

SuroCraft mendukung gagasan pekerjaan layak dan pertumbuhan ekonomi dengan memberi usaha kreatif lokal ruang untuk ditemukan, menceritakan produknya, dan terhubung dengan pembeli. Angka dampak maupun data listing yang tampil saat ini adalah **ilustrasi prototipe**, bukan statistik resmi atau hasil pengukuran dampak.

## Teknologi

- React 19 dan TypeScript
- Vite
- React Router
- Tailwind CSS v4 dan CSS
- Motion untuk animasi
- Lenis untuk pengalaman scroll

## Menjalankan proyek

Pastikan Node.js dan npm sudah tersedia, lalu jalankan:

```bash
npm install
npm run dev
```

Perintah lain:

```bash
npm run build
npm run lint
npm run preview
```

## Pertanyaan untuk meminta masukan

1. Dalam sekali lihat, apakah konsep dan target pengguna SuroCraft sudah jelas?
2. Apakah katalog dan halaman pengrajin terasa membantu untuk menemukan serta mengenal karya?
3. Bagian mana yang terasa membingungkan, terlalu ramai, atau kurang meyakinkan?
4. Fitur atau informasi apa yang perlu ditambahkan agar pengrajin dan pembeli lebih percaya?
5. Apakah hubungan proyek ini dengan SDG 8 sudah terasa konkret, atau perlu dijelaskan dengan cara lain?
6. Untuk bagian cerita pengrajin di beranda, format seperti apa yang paling menarik dan tidak terasa penuh?

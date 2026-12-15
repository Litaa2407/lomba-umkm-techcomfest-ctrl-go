# Panduan mengumpulkan cerita pengrajin

Halaman setiap pengrajin di SuroCraft punya ruang untuk cerita usaha, kutipan, ciri khas, dan foto proses. Bagian itu **baru muncul setelah diisi dengan data asli dari pengrajin**. Panduan ini berisi apa yang perlu ditanyakan dan cara memasukkannya ke website.

Prinsipnya: jangan mengarang. Setiap nama, tahun, kutipan, dan foto harus berasal dari pengrajin atau sudah mereka setujui. Cerita asli dari 3–5 pengrajin lebih meyakinkan juri daripada 12 cerita karangan.

## Sebelum wawancara

- Hubungi lewat WhatsApp atau Instagram, atau datang langsung saat jam buka (lihat jam operasional di halaman pengrajin).
- Jelaskan singkat: SuroCraft adalah proyek lomba yang menampilkan pengrajin Surabaya, dan cerita mereka akan tampil di halaman profil.
- **Minta izin** untuk:
  - menampilkan nama pemilik
  - mengutip ucapan mereka
  - memotret atau memakai foto proses
  - mencantumkan nomor WhatsApp untuk dihubungi pembeli
- Catat tanggal dan bentuk persetujuan, misalnya tangkapan layar chat.

## Pertanyaan (15–20 menit)

**Awal usaha**
1. Siapa yang memulai usaha ini, dan sejak tahun berapa?
2. Bagaimana awalnya? Kenapa memilih kerajinan ini?
3. Apakah ada cerita keluarga atau kampung di baliknya?

**Karya dan proses**

4. Bahan apa yang dipakai, dan dari mana asalnya?
5. Bagaimana langkah membuat satu karya, dari awal sampai siap jual?
6. Berapa lama membuat satu karya?
7. Apa yang membuat karya Anda berbeda? (motif, teknik, bahan, kebiasaan)

**Orang dan tantangan**

8. Berapa orang yang terlibat? Apakah melibatkan warga sekitar?
9. Apa tantangan terbesar saat ini? (pemasaran, bahan, modal, pembeli)
10. Apa harapan Anda untuk usaha ini?

**Penutup**

11. Kalau ada satu kalimat untuk calon pembeli, apa yang ingin Anda sampaikan? *(ini bahan untuk kutipan)*

Rekam (dengan izin) atau catat jawabannya dengan kata-kata mereka sendiri.

## Foto proses

- Ambil 3–6 foto: tangan yang sedang bekerja, alat, bahan mentah, setengah jadi, dan workshop.
- Pakai cahaya alami dan posisi horizontal (landscape).
- Jangan memotret wajah atau anak-anak tanpa izin.
- Simpan di `src/assets/process/`, dengan nama seperti `witrove-proses-1.webp`.
- Kecilkan ukuran file sebelum dipakai (lebar sekitar 1200 px, format WebP, di bawah 200 KB).

## Memasukkan ke website

Buka [`src/data/artisanStories.ts`](../src/data/artisanStories.ts) dan isi bagian pengrajin yang bersangkutan. Semua kolom boleh dikosongkan; yang kosong tidak tampil.

```ts
// di bagian atas file
import witroveProses1 from '../assets/process/witrove-proses-1.webp'

// di dalam artisanStories
'witrove-surabaya': {
  founder: '...',            // nama pengelola, sesuai izin
  since: 2018,               // tahun mulai usaha
  paragraphs: [
    '...',                   // cerita awal usaha
    '...',                   // apa yang membuat mereka terus berkarya
  ],
  signature: '...',          // ciri khas karya
  quote: '...',              // kalimat asli pengrajin
  processPhotos: [
    { src: witroveProses1, alt: 'Tangan menganyam serat eceng gondok' },
  ],
  processSteps: [            // opsional: kalau proses mereka berbeda dari proses umum
    { title: '...', description: '...' },
  ],
  source: 'Wawancara langsung, 12 Januari 2027',
},
```

Catatan:
- `paragraphs` menggantikan kalimat singkat yang tampil sekarang.
- Kalau `processSteps` diisi, judul bagian proses berubah dari "Proses umum kerajinan …" menjadi "Cara [nama usaha] berkarya".
- `source` tidak tampil di website. Kolom ini catatan untuk tim jika juri bertanya asal datanya.
- Nomor WhatsApp diisi di [`src/data/products.ts`](../src/data/products.ts) pada kolom `whatsappNumber` (format `628xxxxxxxxxx`).

## Daftar periksa per pengrajin

- [ ] Izin tampil dan izin kutipan sudah dicatat
- [ ] `founder` dan `since` sudah dikonfirmasi
- [ ] Minimal 1 paragraf cerita dengan kata-kata mereka
- [ ] 1 kutipan asli
- [ ] 3 foto proses (opsional, tapi sangat membantu)
- [ ] Nomor WhatsApp dengan izin
- [ ] Hasilnya sudah dicek di halaman pengrajin di website

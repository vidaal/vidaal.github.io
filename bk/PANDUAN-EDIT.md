# Panduan Edit Isi Buku Pegangan Metode GT (`bk/`)

Folder `bk/` dirancang agar seluruh isi buku bisa diperbaiki, ditambah, atau dirapikan dengan mudah **tanpa perlu menyentuh HTML rumit**.

---

## 1. Mengedit Isi Bab yang Sudah Ada (Cara Tercepat)

Setiap bab disimpan sebagai file **Markdown biasa (`.md`)** di dalam folder `bk/content/`:

- `bk/content/00-ringkasan.md` — Ringkasan & Filosofi
- `bk/content/01-pengenalan.md` — Bab 1: Pengenalan
- `bk/content/02-konsep-gt.md` — Bab 2: Konsep Metode GT
- ... hingga `bk/content/15-mengelola-keuntungan.md`

**Cara edit langsung dari browser (GitHub):**
1. Buka halaman bab yang ingin diperbaiki di `https://ayuvida.github.io/bk/`.
2. Klik tombol **✎ Edit Bab** di pojok kanan atas halaman—kamu akan langsung diarahkan ke editor GitHub untuk file `.md` bab tersebut.
3. Ubah teks seperti menulis dokumen biasa (`#` untuk judul, `**tebal**`, `-` untuk daftar, `>` untuk kutipan, `| ... |` untuk tabel).
4. Klik **Commit changes** — dalam ±1 menit tampilan di `ayuvida.github.io/bk/` otomatis terbarui.

---

## 2. Mengubah Judul Bab, Rumus, atau Contoh Kode (Panel Kanan)

Buka file `bk/chapters-config.js`. Di sana setiap bab ditulis rapi sebagai satu objek terpisah:
- `title` — judul bab di sidebar dan breadcrumb
- `category` — kelompok bagian di sidebar (`I · Fondasi`, `II · Membaca Grafik`, dst.)
- `badge` — label kecil di atas judul bab
- `file` — nama file Markdown di folder `bk/content/` (tanpa `.md`)
- `spec` — ringkasan fokus, rumus, dan aturan di tab **Rumus**
- `javascript`, `python`, `pinescript` — contoh kode di tab **Kode**

---

## 3. Menambah Bab Baru (Misal Bab 16)

1. Buat file baru di `bk/content/16-judul-bab-baru.md` berisi materi Markdown.
2. Tambahkan 1 entri baru di daftar `window.AYUVIDA_BOOK_CHAPTERS` di dalam `bk/chapters-config.js`.
3. Sidebar navigasi, tombol *Bab Sebelumnya / Selanjutnya*, pencarian `Ctrl + K`, dan tombol *Edit Bab* akan otomatis mengenali bab baru tersebut.

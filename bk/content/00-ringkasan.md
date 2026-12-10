# TABRANIJ — Ringkasan & Filosofi

Buku pegangan resmi ekosistem **Warvida** (*Kehidupan yang Bernilai*) untuk grup investasi dan *trading* menggunakan metode **GT (Grafik Tabranij)** — Bab 1 hingga Bab 15.

> *Persiapan perang adalah agar tetap damai atau mencari kemenangan.* Sistem baca grafik yang objektif membantu kita menjaga ketenangan, melindungi modal, dan membangun kehidupan yang bernilai.

<div class="tabranij-letters" aria-label="T A B R A N I J">
  <span>T</span><span>A</span><span>B</span><span>R</span><span>A</span><span>N</span><span>I</span><span>J</span>
</div>

Sistem kode visual **TABRANIJ** dirancang untuk membaca anatomi satu lilin harga secara cepat, konsisten, dan dapat diverifikasi secara matematis.

## Parameter Inti TABRANIJ

| Huruf | Nama | Arti & Peran |
| :--- | :--- | :--- |
| **T** | **Tinggi** | Harga tertinggi pada suatu periode (*High*) |
| **A** | **Atas** | `T − max(Awal, Inti)` — rentang sumbu atas di atas tubuh |
| **B** | **Bawah** | `min(Awal, Inti) − R` — rentang sumbu bawah di bawah tubuh |
| **R** | **Rendah** | Harga terendah pada suatu periode (*Low*) |
| **A** | **Awal** | Harga pembukaan periode (*Open*) |
| **N** | **Neto** | `∣Inti − Awal∣` — rentang murni tubuh lilin |
| **I** | **Inti** | Harga penutupan atau harga berjalan saat ini (*Close / Live*) |
| **J** | **Julat** | `T − R` — jangkauan penuh satu periode |

```text
Identitas Matematis : Julat = Atas + Neto + Bawah
Aturan Bias         : Inti >= Awal (Naik / Bullish) | Inti < Awal (Turun / Bearish)
```

## Cara Memulai

- Pilih bagian di sidebar kiri untuk berpindah antar bab, atau tekan `Ctrl + K` untuk mencari istilah apa saja.
- Mulai membaca secara berurutan dari [Bab 1 — Pengenalan](#01-pengenalan).
- Gunakan panel kanan untuk mengecek **Rumus**, menyalin **Kode** (`JavaScript`, `Python`, `Pine Script`), atau mencoba **Simulator TARI** secara langsung.
- Jelajahi juga [Lab Kristal 3D (`warvida.github.io/tabranij/`)](https://warvida.github.io/tabranij/) dan [Repositori `bk` di GitHub](https://github.com/warvida/bk).



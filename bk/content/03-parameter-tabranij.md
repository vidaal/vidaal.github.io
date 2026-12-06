# Parameter TABRANIJ

> Definisi final Metode GT: empat titik **TARI** dan empat **rentang** yang selalu memenuhi identitas matematis `Julat = Atas + Neto + Bawah`.

## 3.1 Asal-Usul Nama

**TABRANIJ** disusun agar mudah dihafal dan diucapkan dalam satu tarikan napas. Empat titik acuannya diikat dalam akronim **TARI**:

```text
TARI = Tinggi · Awal · Rendah · Inti
```

## 3.2 Tabel Master

### Titik — TARI

| Kode | Komponen | Keterangan |
| :--- | :--- | :--- |
| **T** | Tinggi | Harga tertinggi periode |
| **A** | Awal | Harga pembukaan |
| **R** | Rendah | Harga terendah periode |
| **I** | Inti | Harga sekarang / penutupan |

### Rentang

| Kode | Komponen | Rumus |
| :--- | :--- | :--- |
| **A** | Atas | `T − max(Awal, I)` |
| **B** | Bawah | `min(Awal, I) − R` |
| **N** | Neto | `∣I − Awal∣` |
| **J** | Julat | `T − R` |

```text
Julat = Atas + Neto + Bawah
```

## 3.3 Membedakan Dua Huruf "A"

Selalu sebut secara utuh **Awal** (titik harga pembukaan) atau **Atas** (rentang sumbu atas), jangan hanya menyebut "A".

## 3.4 Urutan Kerja Standar

1. Catat empat titik **TARI**.
2. Hitung **Atas**, **Bawah**, **Neto**, dan **Julat**.
3. Verifikasi identitas matematis.
4. Tentukan bias (`Inti` vs `Awal`).



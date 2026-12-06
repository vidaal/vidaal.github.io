# Membaca Candle dengan GT

> Satu candle adalah satu "kalimat" **TABRANIJ**. Baca **titik** dulu (TARI), ukur **rentang**, lalu simpulkan bias dan proporsinya.

## 4.1 Urutan Baca

```text
1. TARI    → Tinggi · Awal · Rendah · Inti
2. Rentang → Atas · Neto · Bawah · Julat
3. Cek     → Atas + Neto + Bawah = Julat
4. Bias    → Inti vs Awal
5. Bentuk  → Proporsi wick (Atas/Bawah) vs body (Neto)
```

## 4.2 Pemetaan OHLC ke TARI

| Istilah OHLC | Kode GT |
| :--- | :--- |
| High | **T** · Tinggi |
| Open | **Awal** |
| Low | **R** · Rendah |
| Close / Live | **I** · Inti |

## 4.3 Rumus Rentang

```text
Atas  = T − max(Awal, I)
Bawah = min(Awal, I) − R
Neto  = |I − Awal|
Julat = T − R
```

## 4.4 Membaca Proporsi

| Pola Visual | Ciri Numerik GT |
| :--- | :--- |
| Body dominan (*Marubozu*) | **Neto** besar (`>= 70%` dari Julat) |
| Keseimbangan (*Doji*) | **Neto** mendekati `0` (`<= 10%` dari Julat) |
| Wick atas panjang (*Shooting Star*) | **Atas** besar (`>= 55%` dari Julat) |
| Wick bawah panjang (*Hammer*) | **Bawah** besar (`>= 55%` dari Julat) |

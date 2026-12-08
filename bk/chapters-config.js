/**
 * WARSUBI · Pustaka Metode GT (Grafik Tabranij)
 * ---------------------------------------------------------------------------
 * Daftar bab, urutan navigasi, rumus panel kanan, dan contoh kode.
 *
 * CARA EDIT ISI BUKU:
 *   Cukup edit file Markdown (.md) di folder `bk/content/` (misal: 01-pengenalan.md).
 *
 * CARA MENAMBAH BAB BARU:
 *   1. Buat file `bk/content/16-nama-bab.md`
 *   2. Tambahkan 1 objek baru di daftar `WARSUBI_BOOK_CHAPTERS` di bawah ini.
 */

window.WARSUBI_BOOK_META = {
  brand: 'WARSUBI',
  philosophy: 'Kehidupan yang Bernilai',
  bookTitle: 'Pustaka Metode GT · TABRANIJ',
  portalUrl: '../',
  lab3dUrl: '../tabranij/',
  repoUrl: 'https://github.com/warsubi/warsubi.github.io/tree/main/bk',
  githubEditBase: 'https://github.com/warsubi/warsubi.github.io/edit/main/bk/content/'
};

window.WARSUBI_BOOK_CHAPTERS = [
  {
    id: 'index',
    num: '00',
    category: 'Beranda',
    badge: 'METODE GT · GRAFIK TABRANIJ',
    title: 'Ringkasan & Filosofi',
    file: '00-ringkasan',
    spec: {
      fokus: 'Kerangka analitis TABRANIJ (TARI + Rentang) demi pengambilan keputusan yang tenang dan terukur.',
      identitas: 'Julat = Atas + Neto + Bawah',
      titik_tari: true
    },
    javascript: `// TABRANIJ Core Model (JavaScript)
function hitungTabranij(T, A, R, I) {
  const atas  = +(T - Math.max(A, I)).toFixed(4);
  const bawah = +(Math.min(A, I) - R).toFixed(4);
  const neto  = +Math.abs(I - A).toFixed(4);
  const julat = +(T - R).toFixed(4);
  const bias  = I >= A ? 'BULLISH' : 'BEARISH';
  const valid = Math.abs(julat - (atas + neto + bawah)) < 1e-6;
  return { atas, neto, bawah, julat, bias, valid };
}`,
    python: `# TABRANIJ Core Model (Python)
class Tabranij:
    def __init__(self, T, A, R, I):
        self.T = float(T)  # Tinggi (High)
        self.A = float(A)  # Awal (Open)
        self.R = float(R)  # Rendah (Low)
        self.I = float(I)  # Inti (Close / Live)

    def hitung(self):
        atas  = self.T - max(self.A, self.I)
        bawah = min(self.A, self.I) - self.R
        neto  = abs(self.I - self.A)
        julat = self.T - self.R
        bias  = "BULLISH" if self.I >= self.A else "BEARISH"
        valid = round(julat, 4) == round(atas + neto + bawah, 4)
        return {
            "Atas": atas, "Neto": neto, "Bawah": bawah,
            "Julat": julat, "Bias": bias, "Valid": valid
        }`,
    pinescript: `//@version=5
indicator("TABRANIJ — Metode GT", overlay=true)
T     = high
A     = open
R     = low
I     = close
Atas  = T - math.max(A, I)
Bawah = math.min(A, I) - R
Neto  = math.abs(I - A)
Julat = T - R
biasBull = I >= A
plotshape(biasBull, title="Bullish", color=color.new(#D4AF37, 0), style=shape.triangleup)`
  },
  {
    id: '01-pengenalan',
    num: '01',
    category: 'I · Fondasi',
    badge: 'BAB 1 · FONDASI',
    title: 'Pengenalan',
    file: '01-pengenalan',
    spec: {
      fokus: 'Menyamakan bahasa baca grafik tim dan mengeliminasi keputusan impulsif.',
      identitas: 'TARI = Tinggi · Awal · Rendah · Inti',
      titik_tari: true
    },
    javascript: `// Bab 1: Ekstraksi Titik TARI dari Candle OHLC
const ekstrakTARI = ({ high, open, low, close }) => ({
  T: high,
  A: open,
  R: low,
  I: close
});`,
    python: `# Bab 1: Ekstraksi Titik TARI dari Candle OHLC
def ekstrak_tari(candle):
    return {
        "T": candle["high"],
        "A": candle["open"],
        "R": candle["low"],
        "I": candle["close"],
    }`,
    pinescript: `// Bab 1: Definisi Titik TARI di Pine Script
T = high
A = open
R = low
I = close`
  },
  {
    id: '02-konsep-gt',
    num: '02',
    category: 'I · Fondasi',
    badge: 'BAB 2 · FONDASI',
    title: 'Konsep Metode GT',
    file: '02-konsep-gt',
    spec: {
      fokus: 'Urutan kerja wajib: 1. Pasak (TARI) → 2. Ukur (Rentang) → 3. Cek Identitas → 4. Tentukan Bias.',
      identitas: 'I >= Awal => Bullish | I < Awal => Bearish'
    },
    javascript: `// Bab 2: Menentukan Bias Lokal Candle
const getBias = (I, Awal) => (I >= Awal ? 'BULLISH' : 'BEARISH');`,
    python: `# Bab 2: Menentukan Bias Lokal Candle
def tentukan_bias(I, Awal):
    return "NAIK / BULLISH" if I >= Awal else "TURUN / BEARISH"`,
    pinescript: `// Bab 2: Bias Lokal di Pine Script
isBullish = close >= open
isBearish = close < open`
  },
  {
    id: '03-parameter-tabranij',
    num: '03',
    category: 'I · Fondasi',
    badge: 'BAB 3 · FONDASI',
    title: 'Parameter TABRANIJ',
    file: '03-parameter-tabranij',
    spec: {
      fokus: 'Tabel master 8 huruf TABRANIJ (4 titik TARI + 4 rentang) serta pembedaan Awal vs Atas.',
      identitas: 'Atas + Neto + Bawah == Julat',
      titik_tari: true
    },
    javascript: `// Bab 3: Verifikasi Identitas Matematis TABRANIJ
function verifikasiIdentitas(atas, neto, bawah, julat) {
  return Math.abs(julat - (atas + neto + bawah)) < 0.0001;
}`,
    python: `# Bab 3: Verifikasi Identitas Matematis TABRANIJ
def verifikasi_identitas(atas, neto, bawah, julat):
    return abs(julat - (atas + neto + bawah)) < 1e-5`,
    pinescript: `// Bab 3: Verifikasi Identitas di Pine Script
julatValid = math.abs(Julat - (Atas + Neto + Bawah)) < 0.001`
  },
  {
    id: '04-membaca-candle',
    num: '04',
    category: 'II · Membaca Grafik',
    badge: 'BAB 4 · MEMBACA GRAFIK',
    title: 'Membaca Candle dengan GT',
    file: '04-membaca-candle',
    spec: {
      fokus: 'Klasifikasi bentuk candle dari rasio Atas, Neto, dan Bawah terhadap Julat.',
      identitas: 'Hammer (Bawah >= 55%) · Marubozu (Neto >= 70%) · Doji (Neto <= 10%)'
    },
    javascript: `// Bab 4: Klasifikasi Proporsi Candle GT
function klasifikasiCandle(atas, neto, bawah, julat) {
  if (julat === 0) return 'FLAT';
  const rNeto  = neto / julat;
  const rBawah = bawah / julat;
  const rAtas  = atas / julat;
  if (rNeto >= 0.70) return 'MARUBOZU (MOMENTUM KUAT)';
  if (rNeto <= 0.10) return 'DOJI (KESEIMBANGAN)';
  if (rBawah >= 0.55) return 'HAMMER / REJECTION BAWAH';
  if (rAtas >= 0.55) return 'SHOOTING STAR / REJECTION ATAS';
  return 'NORMAL';
}`,
    python: `# Bab 4: Klasifikasi Proporsi Candle GT
def klasifikasi_candle(atas, neto, bawah, julat):
    if julat == 0:
        return "FLAT"
    if neto / julat >= 0.70:
        return "MARUBOZU (MOMENTUM KUAT)"
    if neto / julat <= 0.10:
        return "DOJI (KESEIMBANGAN)"
    if bawah / julat >= 0.55:
        return "HAMMER / REJECTION BAWAH"
    if atas / julat >= 0.55:
        return "SHOOTING STAR / REJECTION ATAS"
    return "SPINNING TOP / NORMAL"`,
    pinescript: `// Bab 4: Deteksi Hammer & Shooting Star
isHammer = (Bawah / Julat >= 0.55) and (Neto / Julat <= 0.35)
isStar   = (Atas / Julat >= 0.55) and (Neto / Julat <= 0.35)`
  },
  {
    id: '05-bias-arah-struktur',
    num: '05',
    category: 'II · Membaca Grafik',
    badge: 'BAB 5 · MEMBACA GRAFIK',
    title: 'Bias, Arah, dan Struktur',
    file: '05-bias-arah-struktur',
    spec: {
      fokus: 'Menyatukan bias mikro 1 candle dengan arah beruntun dan struktur swing/level kunci.',
      identitas: 'Bias (1 Candle) → Arah (Rangkaian) → Struktur (Swing & Level)'
    },
    javascript: `// Bab 5: Cek Keselarasan Struktur H1 & D1
const cekSelaras = (biasH1, biasD1) =>
  biasH1 === biasD1 ? 'SELARAS' : 'DIVERGENSI';`,
    python: `# Bab 5: Cek Keselarasan Struktur H1 & D1
def cek_alignment_struktur(bias_h1, bias_d1):
    return "SELARAS / HIGH PROBABILITY" if bias_h1 == bias_d1 else "KONTRA-TREN / CAUTION"`,
    pinescript: `// Bab 5: Keselarasan Multi-Struktur
biasH1    = request.security(syminfo.tickerid, "60", close >= open)
biasD1    = request.security(syminfo.tickerid, "D",  close >= open)
isAligned = biasH1 == biasD1`
  },
  {
    id: '06-multi-candle-timeframe',
    num: '06',
    category: 'II · Membaca Grafik',
    badge: 'BAB 6 · MEMBACA GRAFIK',
    title: 'Multi-Candle & Timeframe',
    file: '06-multi-candle-timeframe',
    spec: {
      fokus: 'Alur top-down: HTF (D1/H4) untuk navigasi → MTF (H1) untuk zona → LTF (M15/M5) untuk timing.',
      identitas: 'HTF (Arah) → MTF (Zona) → LTF (Timing TARI)'
    },
    javascript: `// Bab 6: Skor Keselarasan Multi-Timeframe
function multiTfScore(tfArray) {
  const bullish = tfArray.filter(t => t.bias === 'BULLISH').length;
  return { score: \`\${bullish}/\${tfArray.length}\`, pass: bullish >= 2 };
}`,
    python: `# Bab 6: Matriks Konfirmasi Multi-Timeframe
def multi_tf_matrix(tf_list):
    bulls = sum(1 for x in tf_list if x["bias"] == "BULLISH")
    return {
        "bull_ratio": bulls / len(tf_list),
        "status": "STRONG BUY" if bulls >= 2 else "NEUTRAL"
    }`,
    pinescript: `// Bab 6: Multi-TF Tracker
bullD   = request.security(syminfo.tickerid, "D",   close >= open)
bullH4  = request.security(syminfo.tickerid, "240", close >= open)
bullM15 = close >= open
allBull = bullD and bullH4 and bullM15`
  },
  {
    id: '07-entry-exit',
    num: '07',
    category: 'III · Eksekusi',
    badge: 'BAB 7 · EKSEKUSI',
    title: 'Setup Entry & Exit',
    file: '07-entry-exit',
    spec: {
      fokus: 'Setiap entry wajib memenuhi 3 unsur tertulis: Konteks + Trigger + Invalidation.',
      sl_formula: 'SL = Ekstrem Julat ± (Julat × 0.08 buffer)',
      tp_formula: 'TP = Entry ± (2.0 × Jarak Risk)'
    },
    javascript: `// Bab 7: Kalkulasi Order Entry, SL Buffer, & TP 1:2
function hitungOrder(tipe, entry, T, R, julat, rrr = 2.0) {
  const buffer = julat * 0.08;
  const sl   = tipe === 'BUY' ? R - buffer : T + buffer;
  const risk = Math.abs(entry - sl);
  const tp   = tipe === 'BUY' ? entry + (risk * rrr) : entry - (risk * rrr);
  return { entry, sl: +sl.toFixed(2), tp: +tp.toFixed(2), rrr: \`1:\${rrr}\` };
}`,
    python: `# Bab 7: Kalkulasi Order Entry, SL Buffer, & TP 1:2
def kalkulasi_order(tipe, entry, T, R, julat, rrr=2.0):
    buffer = julat * 0.08
    if tipe == "BUY":
        sl   = R - buffer
        risk = entry - sl
        tp   = entry + (risk * rrr)
    else:
        sl   = T + buffer
        risk = sl - entry
        tp   = entry - (risk * rrr)
    return {"entry": entry, "sl": round(sl, 2), "tp": round(tp, 2), "rrr": f"1:{rrr}"}`,
    pinescript: `// Bab 7: Auto SL Buffer & TP 1:2
buffer = Julat * 0.08
longSL = R - buffer
longTP = close + (close - longSL) * 2.0`
  },
  {
    id: '08-manajemen-risiko',
    num: '08',
    category: 'III · Eksekusi',
    badge: 'BAB 8 · EKSEKUSI',
    title: 'Manajemen Risiko',
    file: '08-manajemen-risiko',
    spec: {
      fokus: 'Batas risiko 0,5%–1% ekuitas per transaksi; stop dan evaluasi setelah 3 loss beruntun.',
      identitas: 'Size = (Ekuitas × %Risiko) / (Jarak SL × Nilai Point)'
    },
    javascript: `// Bab 8: Kalkulasi Ukuran Posisi Adaptif
function positionSize(equity, riskPct, entry, sl) {
  const maxRisk = equity * (riskPct / 100);
  const dist = Math.abs(entry - sl);
  return dist === 0 ? 0 : +(maxRisk / dist).toFixed(4);
}`,
    python: `# Bab 8: Kalkulasi Ukuran Posisi Adaptif
def hitung_position_size(equity, risk_pct, entry_price, sl_price):
    risk_modal = equity * (risk_pct / 100.0)
    jarak_sl = abs(entry_price - sl_price)
    if jarak_sl == 0:
        return 0
    return round(risk_modal / jarak_sl, 4)`,
    pinescript: `// Bab 8: Position Sizing 1% Ekuitas
riskPerTrade = strategy.equity * 0.01
slPoints     = math.abs(close - longSL)
qty          = riskPerTrade / slPoints`
  },
  {
    id: '09-contoh-kasus',
    num: '09',
    category: 'III · Eksekusi',
    badge: 'BAB 9 · EKSEKUSI',
    title: 'Contoh Kasus',
    file: '09-contoh-kasus',
    spec: {
      fokus: 'Dokumentasi terstruktur dari konteks HTF, trigger TARI, rencana order, hingga pelajaran proses.',
      identitas: 'Proses Konsisten > Hasil Tunggal'
    },
    javascript: `// Bab 9: Struktur Catatan Studi Kasus
const tradeLog = {
  pair: 'XAUUSD',
  tf: 'H1',
  bias: 'BULLISH',
  entry: 2654.0,
  sl: 2647.0,
  tp: 2668.0,
  result: '+2.0R'
};`,
    python: `# Bab 9: Struktur Catatan Studi Kasus
studi_kasus_1 = {
    "pair": "XAUUSD",
    "tf": "H1",
    "TARI": {"T": 2668.5, "A": 2652.0, "R": 2648.0, "I": 2664.0},
    "hasil": "WIN +2.0R",
    "catatan": "Konfirmasi hammer di H4 tepat pada zona support kunci"
}`,
    pinescript: `// Bab 9: Contoh Filter Entry Sederhana
if (ta.crossover(close, ta.sma(close, 20)) and isHammer)
    strategy.entry("GT_Buy", strategy.long)`
  },
  {
    id: '10-tool-visualizer',
    num: '10',
    category: 'IV · Alat & Disiplin',
    badge: 'BAB 10 · ALAT & DISIPLIN',
    title: 'Tool Visualizer Tabranij Pro',
    file: '10-tool-visualizer',
    spec: {
      fokus: 'Latihan visual langsung melalui Simulator TARI di panel kanan dan Lab Kristal 3D.',
      identitas: 'warsubi.github.io/tabranij/'
    },
    javascript: `// Bab 10: Contoh Live Feed TARI (WebSocket)
const ws = new WebSocket('wss://stream.binance.com:9443/ws/btcusdt@kline_1m');
ws.onmessage = (e) => {
  const { k } = JSON.parse(e.data);
  const tari = { T: +k.h, A: +k.o, R: +k.l, I: +k.c };
  console.log(hitungTabranij(tari.T, tari.A, tari.R, tari.I));
};`,
    python: `# Bab 10: Ambil Data Candle untuk Ekstraksi TARI
def fetch_tabranij_url(pair="BTCUSDT", interval="1h"):
    return f"https://api.binance.com/api/v3/klines?symbol={pair}&interval={interval}&limit=1"`,
    pinescript: `// Bab 10: Plot Rentang Julat & Neto
plot(Julat, title="Total Julat", color=color.new(#D4AF37, 0))
plot(Neto,  title="Neto Body",   color=color.new(#A1A1AA, 0))`
  },
  {
    id: '11-checklist-harian',
    num: '11',
    category: 'IV · Alat & Disiplin',
    badge: 'BAB 11 · ALAT & DISIPLIN',
    title: 'Checklist Harian Grup',
    file: '11-checklist-harian',
    spec: {
      fokus: 'Protokol disiplin sebelum sesi, saat sesi berlangsung, dan evaluasi setelah sesi.',
      identitas: 'Mental Tenang · Risiko Terhitung · Struktur Valid'
    },
    javascript: `// Bab 11: Validasi Checklist Sebelum Eksekusi
const checklist = {
  emosiTenang: true,
  riskTerhitung: true,
  strukturValid: true,
  siapJurnal: true
};
const bolehEksekusi = Object.values(checklist).every(Boolean);`,
    python: `# Bab 11: Validasi Checklist Sebelum Eksekusi
checklist = [
    ("Kondisi Emosi Tenang", True),
    ("Kalender Berita Diperiksa", True),
    ("Struktur HTF & LTF Selaras", True),
    ("SL & Risiko <= 1% Terhitung", True),
]
boleh_eksekusi = all(status for _, status in checklist)`,
    pinescript: `// Bab 11: Pengingat Protokol Harian
var string protokol = "WAJIB LENGKAPI CHECKLIST SEBELUM ENTRY"`
  },
  {
    id: '12-glosarium',
    num: '12',
    category: 'IV · Alat & Disiplin',
    badge: 'BAB 12 · ALAT & DISIPLIN',
    title: 'Glosarium',
    file: '12-glosarium',
    spec: {
      fokus: 'Kamus ringkas istilah standar Metode GT agar komunikasi tim tetap presisi.',
      identitas: 'TARI · Atas · Bawah · Neto · Julat · Bias · Buffer',
      titik_tari: true
    },
    javascript: `// Bab 12: Kamus Istilah Inti TABRANIJ
const GLOSARIUM = {
  TARI:  'Tinggi, Awal, Rendah, Inti',
  Atas:  'T - max(Awal, Inti)',
  Bawah: 'min(Awal, Inti) - R',
  Neto:  '|Inti - Awal|',
  Julat: 'T - R'
};`,
    python: `# Bab 12: Kamus Istilah Inti TABRANIJ
GLOSARIUM = {
    "TARI":  "Tinggi, Awal, Rendah, Inti (4 titik utama)",
    "Julat": "Jangkauan pergerakan harga total (T - R)",
    "Neto":  "Rentang murni tubuh candle (|I - Awal|)",
    "Bias":  "Orientasi arah pasar (Inti vs Awal)"
}`,
    pinescript: `// Bab 12: Referensi Singkat Istilah GT
// TARI = Tinggi, Awal, Rendah, Inti
// Julat = Atas + Neto + Bawah`
  },
  {
    id: '13-nasihat-investasi',
    num: '13',
    category: 'V · Finansial & Kebiasaan',
    badge: 'BAB 13 · FINANSIAL',
    title: 'Nasihat Investasi',
    file: '13-nasihat-investasi',
    spec: {
      fokus: 'Menjaga modal dan ketenangan hidup sebagai fondasi pertumbuhan jangka panjang.',
      identitas: 'Lindungi Modal · Konsisten · Sabar · Tanpa FOMO'
    },
    javascript: `// Bab 13: Batas Drawdown Harian
const maxDrawdownLimit = 0.03; // Berhenti bila drawdown harian >= 3%
const wajibBerhenti = (peak, current) => ((peak - current) / peak) >= maxDrawdownLimit;`,
    python: `# Bab 13: Hitung Persentase Drawdown
def hitung_drawdown(peak_equity, current_equity):
    if peak_equity <= 0:
        return 0.0
    return round((peak_equity - current_equity) / peak_equity * 100.0, 2)`,
    pinescript: `// Bab 13: Proteksi Batas Drawdown Harian
strategy.risk.max_intraday_loss(3, strategy.percent_of_equity)`
  },
  {
    id: '14-jurnal-trading',
    num: '14',
    category: 'V · Finansial & Kebiasaan',
    badge: 'BAB 14 · FINANSIAL',
    title: 'Jurnal Trading',
    file: '14-jurnal-trading',
    spec: {
      fokus: 'Mencatat data objektif TARI, hasil R-multiple, dan refleksi psikologi setiap transaksi.',
      identitas: 'Tanggal · Instrumen · Setup · TARI · Hasil (R) · Pelajaran'
    },
    javascript: `// Bab 14: Simpan Entri Jurnal di LocalStorage
function logTrade(trade) {
  const logs = JSON.parse(localStorage.getItem('warsubi_gt_trades') || '[]');
  logs.push({ ...trade, date: new Date().toISOString() });
  localStorage.setItem('warsubi_gt_trades', JSON.stringify(logs));
}`,
    python: `# Bab 14: Template Entri Jurnal Trading
jurnal_entry = {
    "id": "GT-2026-001",
    "instrument": "XAUUSD",
    "tari": {"T": 2668.0, "A": 2654.0, "R": 2649.0, "I": 2665.0},
    "result_r": 2.0,
    "pelajaran": "Sabar menunggu konfirmasi di zona MTF"
}`,
    pinescript: `// Bab 14: Catat Setiap Eksekusi ke Jurnal Eksternal
// Fokus pada kepatuhan proses & R-multiple`
  },
  {
    id: '15-mengelola-keuntungan',
    num: '15',
    category: 'V · Finansial & Kebiasaan',
    badge: 'BAB 15 · FINANSIAL',
    title: 'Mengelola Keuntungan',
    file: '15-mengelola-keuntungan',
    spec: {
      fokus: 'Mengalirkan profit ke pengamanan nilai nyata, pertumbuhan modal, dan cadangan keluarga.',
      identitas: '50% Aset & Rekening Nyata · 30% Modal · 20% Cadangan & Berbagi'
    },
    javascript: `// Bab 15: Skema Alokasi Keuntungan 50 / 30 / 20
function distribusiProfit(profit) {
  return {
    amankanNilaiNyata: +(profit * 0.50).toFixed(2),
    kembangkanModal:   +(profit * 0.30).toFixed(2),
    cadanganDanBerbagi:+(profit * 0.20).toFixed(2)
  };
}`,
    python: `# Bab 15: Skema Alokasi Keuntungan 50 / 30 / 20
def alokasi_profit(total_profit):
    return {
        "amankan_nilai_nyata": round(total_profit * 0.50, 2),
        "kembangkan_modal":    round(total_profit * 0.30, 2),
        "cadangan_berbagi":    round(total_profit * 0.20, 2),
    }`,
    pinescript: `// Bab 15: Prinsip Distribusi Profit 50 / 30 / 20
// Mengalirkan hasil pasar menuju kehidupan yang bernilai`
  }
];

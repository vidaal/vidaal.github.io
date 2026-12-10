const KUNCI = 'warvida-v1';
const awal = { modal: 100, akun: 100, risiko: 1, batas: 3, batasNom: false, target: 3, targetNom: false, trades: [], pools: [] };
const $ = id => document.getElementById(id);
const angka = v => Number(v) || 0;

// Hanya terima data yang bentuknya benar
function rapikan(d) {
  if (!d || !Array.isArray(d.trades) || !Array.isArray(d.pools)) throw new Error('format');
  const ambil = (o, teks, nomor) => Object.fromEntries([
    ...teks.map(k => [k, String(o?.[k] ?? '')]), ...nomor.map(k => [k, angka(o?.[k])])]);
  return {
    modal: angka(d.modal), akun: d.akun === 1 ? 1 : 100, risiko: angka(d.risiko), batas: angka(d.batas),
    batasNom: d.batasNom === true, target: d.target === undefined ? 3 : angka(d.target), targetNom: d.targetNom === true,
    trades: d.trades.map(t => ambil(t, ['tgl', 'catatan'], ['arah', 'lot', 'masuk', 'keluar', 'biaya', 'kontrak'])),
    pools: d.pools.map(p => ambil(p, ['nama', 'plat'], ['setor', 'nilai', 'fee']))
  };
}

let data = { ...awal, trades: [], pools: [] };
try { const s = localStorage.getItem(KUNCI); if (s) data = rapikan(JSON.parse(s)); } catch (e) {}

const usd = n => (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const warna = n => n > 0 ? 'up' : n < 0 ? 'down' : '';
// Ounce per lot: akun standar 100, akun cent setara 1
const hasil = t => (t.keluar - t.masuk) * t.arah * t.lot * (t.kontrak || 100) - t.biaya;
const hariIni = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

function simpan() {
  try { localStorage.setItem(KUNCI, JSON.stringify(data)); }
  catch (e) { $('infoCadangan').textContent = 'Browser menolak menyimpan. Salin cadangan sekarang.'; }
}

function sel(tr, isi, kelas) {
  const td = document.createElement('td');
  td.textContent = isi;
  if (kelas) td.className = kelas;
  tr.append(td);
  return td;
}

function tombolHapus(tr, daftar, item) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = 'Hapus';
  b.onclick = () => {
    if (b.textContent === 'Hapus') { b.textContent = 'Yakin?'; setTimeout(() => b.textContent = 'Hapus', 3000); return; }
    daftar.splice(daftar.indexOf(item), 1);
    simpan(); tampil();
  };
  sel(tr, '').append(b);
}

function kosong(tbody, kolom, pesan) {
  const tr = document.createElement('tr');
  sel(tr, pesan, 'kosong').colSpan = kolom;
  tbody.append(tr);
}

function grafik(titik) {
  const svg = $('grafik');
  svg.replaceChildren();
  const el = (nama, attr, teks) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', nama);
    for (const k in attr) e.setAttribute(k, attr[k]);
    if (teks) e.textContent = teks;
    svg.append(e);
  };
  if (titik.length < 2) {
    el('text', { x: 160, y: 78, 'text-anchor': 'middle' }, 'Grafik muncul setelah transaksi pertama');
    $('grafikInfo').textContent = '';
    return;
  }
  const min = Math.min(...titik), max = Math.max(...titik), r = max - min || 1;
  const x = i => 4 + i * 312 / (titik.length - 1);
  const y = v => 130 - (v - min) / r * 110;
  el('line', { x1: 4, x2: 316, y1: y(titik[0]), y2: y(titik[0]), stroke: 'var(--line)', 'stroke-dasharray': '4 4' });
  el('polyline', { points: titik.map((v, i) => x(i) + ',' + y(v)).join(' '), fill: 'none', stroke: 'var(--gold)', 'stroke-width': 2 });
  el('circle', { cx: x(titik.length - 1), cy: y(titik.at(-1)), r: 3.5, fill: 'var(--gold)' });
  el('text', { x: 4, y: 12 }, 'Tertinggi ' + usd(max));
  el('text', { x: 4, y: 146 }, 'Terendah ' + usd(min));
  $('grafikInfo').textContent = 'Garis putus-putus adalah modal awal.';
}

// Mengisi sepasang kolom % dan USD, lalu mengembalikan nilai USD
function pasangan(nama, dasar) {
  const nom = data[nama + 'Nom'], v = data[nama];
  const usdNya = nom ? v : dasar * v / 100;
  const persen = nom ? (dasar ? v / dasar * 100 : 0) : v;
  for (const [id, isi, sumber] of [[nama + 'Persen', persen, !nom], [nama + 'Nominal', usdNya, nom]])
    if (!sumber || document.activeElement !== $(id)) $(id).value = +isi.toFixed(2);
  return { usd: usdNya, persen };
}

function tampil() {
  const urut = [...data.trades].sort((a, b) => a.tgl.localeCompare(b.tgl));
  const titik = urut.reduce((s, t) => [...s, s.at(-1) + hasil(t)], [data.modal]);
  const saldo = titik.at(-1);
  const today = hariIni();
  const pnlHari = urut.filter(t => t.tgl === today).reduce((s, t) => s + hasil(t), 0);
  const saldoPagi = saldo - pnlHari;
  const dasar = Math.max(0, saldoPagi);
  const batas = pasangan('batas', dasar), target = pasangan('target', dasar);
  const batasUsd = batas.usd;
  const tercapai = target.usd > 0 && pnlHari >= target.usd;
  const persen = n => n.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '%';
  $('ringkasBatas').textContent = `Dihitung dari saldo awal hari ${usd(dasar)}. Berhenti jika rugi ${usd(batas.usd)} (${persen(batas.persen)}) atau untung ${usd(target.usd)} (${persen(target.persen)}).`;
  const rugi = Math.max(0, -pnlHari);
  const stop = saldo <= 0 || (rugi > 0 && rugi >= batasUsd);

  $('saldo').textContent = usd(saldo);
  $('hariIni').textContent = usd(pnlHari);
  $('hariIni').className = warna(pnlHari);
  $('winrate').textContent = urut.length ? Math.round(urut.filter(t => hasil(t) > 0).length / urut.length * 100) + '%' : '-';
  $('totalPool').textContent = usd(data.pools.reduce((s, p) => s + p.nilai + p.fee, 0));
  document.querySelector('.status').classList.toggle('stop', stop);
  $('meterIsi').style.width = (stop ? 100 : batasUsd ? rugi / batasUsd * 100 : 0) + '%';
  $('pesanRisiko').textContent = stop
    ? 'Batas rugi hari ini tercapai. Berhenti trading sampai besok.'
    : tercapai
    ? `Target untung hari ini ${usd(target.usd)} tercapai. Pertimbangkan berhenti dan amankan hasilnya.`
    : `Jatah rugi hari ini tersisa ${usd(batasUsd - rugi)} dari ${usd(batasUsd)}.`;

  // Lot dibulatkan ke bawah, dan tidak melebihi sisa jatah harian
  const sl = angka($('sl').value);
  const risikoUsd = Math.max(0, Math.min(saldo * data.risiko / 100, batasUsd - rugi));
  const lot = sl > 0 && !stop ? Math.floor(risikoUsd / (sl * data.akun) * 100 + 1e-9) / 100 : 0;
  $('lot').textContent = lot.toFixed(2);
  $('lotInfo').textContent = stop ? 'Tidak ada transaksi baru hari ini.'
    : sl <= 0 ? 'Isi jarak stop loss.'
    : lot < 0.01 ? `Lot 0,01 berisiko ${usd(0.01 * sl * data.akun)}, di atas jatah ${usd(risikoUsd)}. Lewati transaksi ini${data.akun === 100 ? ', atau pakai akun cent' : ''}.`
    : `Rugi bila kena stop loss sekitar ${usd(lot * sl * data.akun)}, belum termasuk spread dan slippage.`;

  grafik(titik);

  const tb = $('trades');
  tb.replaceChildren();
  if (!urut.length) kosong(tb, 8, 'Belum ada transaksi. Isi formulir di atas setelah posisi ditutup.');
  for (const t of urut.reverse()) {
    const tr = document.createElement('tr');
    sel(tr, t.tgl); sel(tr, t.arah > 0 ? 'Buy' : 'Sell'); sel(tr, t.lot); sel(tr, t.masuk); sel(tr, t.keluar);
    sel(tr, usd(hasil(t)), warna(hasil(t))); sel(tr, t.catatan, 'catatan');
    tombolHapus(tr, data.trades, t);
    tb.append(tr);
  }

  const pb = $('pools');
  pb.replaceChildren();
  if (!data.pools.length) kosong(pb, 7, 'Belum ada posisi pool.');
  for (const p of data.pools) {
    const tr = document.createElement('tr');
    const h = p.nilai + p.fee - p.setor;
    sel(tr, p.nama); sel(tr, p.plat); sel(tr, usd(p.setor)); sel(tr, usd(p.nilai)); sel(tr, usd(p.fee)); sel(tr, usd(h), warna(h));
    tombolHapus(tr, data.pools, p);
    pb.append(tr);
  }

  const r = 1 + angka($('ubah').value) / 100;
  $('il').textContent = r > 0 ? ((2 * Math.sqrt(r) / (1 + r) - 1) * 100).toFixed(2) + '%' : '-';
}

function isiPengaturan() { for (const k of ['modal', 'risiko']) $(k).value = data[k]; $('akun').value = data.akun; }

for (const nama of ['batas', 'target'])
  for (const [akhiran, nom] of [['Persen', false], ['Nominal', true]])
    $(nama + akhiran).addEventListener('input', e => {
      data[nama] = Math.max(0, angka(e.target.value)); data[nama + 'Nom'] = nom; simpan(); tampil();
    });
for (const k of ['modal', 'risiko'])
  $(k).addEventListener('input', () => { data[k] = Math.max(0, angka($(k).value)); simpan(); tampil(); });
$('akun').addEventListener('change', () => { data.akun = angka($('akun').value); simpan(); tampil(); });
$('sl').addEventListener('input', tampil);
$('ubah').addEventListener('input', tampil);

$('formTrade').addEventListener('submit', e => {
  e.preventDefault();
  data.trades.push({
    tgl: $('tgl').value, arah: angka($('arah').value), lot: angka($('tlot').value),
    masuk: angka($('masuk').value), keluar: angka($('keluar').value),
    biaya: angka($('biaya').value), kontrak: data.akun, catatan: $('catatan').value.trim()
  });
  simpan(); e.target.reset(); $('tgl').value = hariIni(); tampil();
});

$('formPool').addEventListener('submit', e => {
  e.preventDefault();
  data.pools.push({
    nama: $('pnama').value.trim(), plat: $('pplat').value.trim(),
    setor: angka($('psetor').value), nilai: angka($('pnilai').value), fee: angka($('pfee').value)
  });
  simpan(); e.target.reset(); tampil();
});

$('salin').onclick = async () => {
  const box = $('cadangan');
  box.value = JSON.stringify(data);
  try { await navigator.clipboard.writeText(box.value); $('infoCadangan').textContent = 'Cadangan disalin.'; }
  catch (e) { box.select(); $('infoCadangan').textContent = 'Teks sudah dipilih. Salin secara manual.'; }
};

$('pulih').onclick = () => {
  const b = $('pulih');
  let baru;
  try { baru = rapikan(JSON.parse($('cadangan').value)); }
  catch (e) { $('infoCadangan').textContent = 'Teks cadangan tidak valid. Tempel seluruh teksnya.'; return; }
  if (b.textContent === 'Pulihkan') {
    b.textContent = 'Timpa data sekarang?';
    setTimeout(() => b.textContent = 'Pulihkan', 4000);
    return;
  }
  data = baru; b.textContent = 'Pulihkan';
  simpan(); isiPengaturan(); tampil();
  $('infoCadangan').textContent = 'Data dipulihkan.';
};

isiPengaturan();
$('tgl').value = hariIni();
tampil();

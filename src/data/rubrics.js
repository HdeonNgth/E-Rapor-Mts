// =========================================================================
// 1. IMLA' RUBRIC & CALCULATIONS
// =========================================================================
export function calcImla(a1, a2, a3, a4, kkm = 75) {
  const finalScore =
    Math.round(
      ((Number(a1) || 0) * 0.5 +
        (Number(a2) || 0) * 0.25 +
        (Number(a3) || 0) * 0.15 +
        (Number(a4) || 0) * 0.1) *
        100
    ) / 100;

  let grade = 'D';
  let arabicPredikat = 'Maqbul';
  let badgeClass = 'bg-rose-50 text-rose-700 border-rose-200';
  if (finalScore >= 90) {
    grade = 'A';
    arabicPredikat = 'Mumtaz';
    badgeClass = 'bg-emerald-50 text-emerald-800 border-emerald-200';
  } else if (finalScore >= 80) {
    grade = 'B';
    arabicPredikat = 'Jayyid Jiddan';
    badgeClass = 'bg-teal-50 text-teal-800 border-teal-200';
  } else if (finalScore >= 70) {
    grade = 'C';
    arabicPredikat = 'Jayyid';
    badgeClass = 'bg-amber-50 text-amber-800 border-amber-200';
  }

  const isTuntas = finalScore >= kkm;
  return {
    finalScore,
    grade,
    arabicPredikat,
    fullPredikat: `${grade} (${arabicPredikat})`,
    badgeClass,
    isTuntas,
    statusText: isTuntas ? 'TUNTAS' : 'BELUM TUNTAS',
  };
}

export function generateImlaDesc(nama, a1, a2, a3, a4, kkm = 75) {
  const res = calcImla(a1, a2, a3, a4, kkm);
  const studentName = (nama || 'Siswa').trim();
  let kaidah =
    a1 >= 90
      ? 'sangat menguasai kaidah penulisan huruf hijaiyah sambung, pembedaan Alif Lam Qamariyah/Syamsiyah, Ta’ Marbuthah/Maftuhah, penempatan Hamzah, serta tanda baca Mad dan Tanwin'
      : a1 >= 80
      ? 'menguasai dengan baik kaidah penulisan huruf sambung, Alif Lam Qamariyah/Syamsiyah, Ta’ Marbuthah/Maftuhah, Hamzah, serta panjang-pendek (Mad) dan Tanwin'
      : a1 >= 70
      ? 'cukup baik dalam menerapkan kaidah penulisan huruf hijaiyah sambung, Alif Lam, dan Ta’ Marbuthah/Maftuhah, namun perlu ketelitian lebih pada penulisan Hamzah dan Tanwin Fathah'
      : 'masih memerlukan bimbingan intensif dalam kaidah penyambungan huruf hijaiyah, penulisan Hamzah, Ta’ Marbuthah/Maftuhah, serta panjang-pendek (Mad)';

  const khat =
    a2 >= 80
      ? 'Tulisan Khat Naskhi rapi, proporsional, dan mudah dibaca'
      : 'Kerapian tulisan Khat Naskhi dan proporsi huruf pada garis buku perlu terus dilatih';

  const kelengkapan =
    a3 >= 80 && a4 >= 80
      ? 'serta kelengkapan teks dikte dan penggunaan tanda baca (Al-‘Alamat at-Tarqim) sudah sangat tepat.'
      : 'serta perlu meningkatkan ketelitian dalam kelengkapan kata yang didiktekan dan pembubuhan tanda baca (titik, koma, tanda tanya).';

  return `Ananda ${studentName} meraih predikat ${res.fullPredikat} dan ${kaidah}. ${khat}, ${kelengkapan}`;
}

export const IMLA_KISI = [
  { no: 1, materi: 'Kaidah Penulisan Huruf Hijaiyah & Sambung', indikator: 'Siswa mampu menulis huruf hijaiyah secara terpisah maupun bersambung (di awal, tengah, dan akhir kata) sesuai kaidah Khat Naskhi yang rapi dan terbaca.', praktik: "Praktik menulis kalimat pendek yang didiktekan guru (Imla' Masmu').", bagian: 'Bagian I (1–3)' },
  { no: 2, materi: 'Alif Lam Qamariyah dan Syamsiyah', indikator: 'Siswa mampu membedakan penulisan dan pelafalan kata berawalan Alif Lam (ال) Qamariyah dan Syamsiyah dengan tepat saat didiktekan.', praktik: 'Praktik menulis frasa atau kalimat berawalan Alif Lam.', bagian: 'Bagian I (4–5)' },
  { no: 3, materi: "Penulisan Ta' Marbuthah (ة) dan Ta' Maftuhah (ت)", indikator: "Siswa mampu menulis kata berakhiran Ta' Marbuthah dan Ta' Maftuhah secara akurat berdasarkan bunyi akhir dan posisi waqaf/sambung.", praktik: "Praktik menulis paragraf pendek (Imla' Masmu').", bagian: 'Bagian II (Paragraf 1)' },
  { no: 4, materi: "Penulisan Hamzah (Washal & Qatha')", indikator: "Siswa mampu menempatkan huruf Hamzah di awal kata, tengah kata (di atas Alif, Wawu, Ya'), dan akhir kata dengan benar.", praktik: "Praktik menyalin dan melengkapi teks dikte (Imla' Manzhur & Masmu').", bagian: 'Bagian II (Paragraf 1–2)' },
  { no: 5, materi: 'Mad (Bacaan Panjang) dan Tanwin', indikator: "Siswa mampu menuliskan tanda baca panjang (Alif, Wawu, Ya' Sukun) serta membedakan penulisan Tanwin Fathah dengan benar.", praktik: 'Praktik menulis paragraf utuh bertema kehidupan sehari-hari di madrasah.', bagian: 'Bagian II (Paragraf 2)' },
  { no: 6, materi: "Tanda Baca (Al-'Alamat at-Tarqim)", indikator: 'Siswa mampu membubuhkan tanda baca titik (.), koma (،), tanda tanya (؟), dan tanda seru (!) sesuai intonasi pembacaan penguji.', praktik: 'Penilaian terpadu pada keseluruhan hasil tulisan dikte.', bagian: 'Seluruh Bagian' },
];

// =========================================================================
// 2. TAHFIDZ RUBRIC & CALCULATIONS
// =========================================================================
export const TAHFIDZ_ASPECTS = [
  { key: 'a1', group: 'A', label: '1. Kelancaran dan ketepatan hafalan', desc: 'Setoran surah undian tanpa mushaf', max: 25 },
  { key: 'a2', group: 'A', label: "2. Ketepatan urutan ayat dan waqaf-ibtida'", desc: 'Runtut ayat serta tempat berhenti dan memulai bacaan', max: 15 },
  { key: 'a3', group: 'A', label: '3. Kemandirian (tanpa talaqin guru)', desc: 'Menyetor sendiri tanpa dituntun guru', max: 10 },
  { key: 'b1', group: 'B', label: '1. Ketepatan hukum tajwid', desc: 'Hukum bacaan yang diterapkan selama setoran', max: 25 },
  { key: 'b2', group: 'B', label: '2. Ketepatan makhraj dan sifat huruf', desc: 'Ketepatan makhraj, sifat huruf dan fashahah', max: 15 },
  { key: 'b3', group: 'B', label: '3. Adab, kesungguhan dan kelancaran irama', desc: 'Adab tilawah, kesungguhan, dan irama bacaan', max: 10 },
];

const TAHFIDZ_RUBRIC_TXT = {
  a1: ['Sangat lancar, tanpa dibantu penguji (86-100%)', 'Lancar, 1-2 kali tersendat (66-85%)', 'Sering lupa / terbata-bata, beberapa kali dibantu (41-65%)', 'Belum lancar, banyak dibantu atau tidak dapat menyetor (0-40%)'],
  a2: ["Urutan ayat runtut dan waqaf-ibtida' tepat (86-100%)", "Urutan ayat tepat, sedikit kesalahan waqaf-ibtida' (66-85%)", "Beberapa ayat tertukar / waqaf-ibtida' kurang tepat (41-65%)", "Urutan ayat sering salah, waqaf-ibtida' belum tepat (0-40%)"],
  a3: ['Menyetor mandiri tanpa talaqin guru (86-100%)', 'Hampir mandiri, 1-2 kali ditalaqin (66-85%)', 'Sering ditalaqin guru (41-65%)', 'Hampir seluruh ayat harus ditalaqin guru (0-40%)'],
  b1: ['Hukum bacaan diterapkan dengan sempurna (86-100%)', 'Sedikit kesalahan, umumnya khafi (66-85%)', 'Beberapa kesalahan, termasuk jali (41-65%)', 'Banyak kesalahan tajwid (0-40%)'],
  b2: ['Makhraj dan sifat huruf tepat, fashahah baik (86-100%)', 'Sebagian kecil huruf kurang tepat (66-85%)', 'Beberapa huruf belum tepat (41-65%)', 'Banyak huruf salah makhraj (0-40%)'],
  b3: ['Adab sempurna, sungguh-sungguh, irama lancar dan tartil (86-100%)', 'Adab baik, irama cukup lancar (66-85%)', 'Adab cukup, irama kurang stabil (41-65%)', 'Adab kurang, belum sungguh-sungguh (0-40%)'],
};

export function getTahfidzRubricDesc(key, val) {
  const aspect = TAHFIDZ_ASPECTS.find((a) => a.key === key);
  const txt = TAHFIDZ_RUBRIC_TXT[key];
  if (!aspect || !txt) return '';
  const pct = ((Number(val) || 0) / aspect.max) * 100;
  return pct >= 86 ? txt[0] : pct >= 66 ? txt[1] : pct >= 41 ? txt[2] : txt[3];
}

export function calcTahfidz(scores = {}, kkm = 66) {
  const total = ['a1', 'a2', 'a3', 'b1', 'b2', 'b3'].reduce((acc, k) => acc + (Number(scores[k]) || 0), 0);
  if (total >= 86) {
    return {
      finalScore: total,
      predikat: 'Sangat Baik (Mumtaz)',
      status: 'Tuntas',
      isTuntas: total >= kkm,
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      tindakLanjut: "Pengayaan: tasmi' bil ghaib sekali duduk, akselerasi hafalan Juz 29, atau tutor sebaya.",
    };
  }
  if (total >= 66) {
    return {
      finalScore: total,
      predikat: 'Baik (Tuntas/Mutqin)',
      status: 'Tuntas',
      isTuntas: total >= kkm,
      badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
      tindakLanjut: 'Tidak perlu remedial; berhak lanjut ke target surat berikutnya.',
    };
  }
  if (total >= 41) {
    return {
      finalScore: total,
      predikat: 'Cukup',
      status: 'Belum Tuntas',
      isTuntas: false,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
      tindakLanjut: "Remedial parsial: perbaikan waqaf/ibtida' atau pengulangan ayat tertentu.",
    };
  }
  return {
    finalScore: total,
    predikat: 'Perlu Bimbingan Penuh',
    status: 'Belum Tuntas',
    isTuntas: false,
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    tindakLanjut: 'Remedial total: bimbingan talaqqi dan tahsin khusus per ayat.',
  };
}

// =========================================================================
// 3. IBADAH (FIKIH) 9 COMPONENTS & CALCULATIONS
// =========================================================================
export const IBADAH_COMPONENTS = [
  { id: 1, code: 'K1', title: 'Niat dan takbiratul ihram', max: 8, kbc: ['Cinta Allah dan Rasul-Nya'], indicator: 'Peserta didik dapat berniat, menghadap kiblat, dan membaca takbiratul ihram dengan lafal dan sikap tangan yang benar.', observed: 'Niat sholat Subuh, menghadap kiblat, takbiratul ihram dengan lafal benar, sikap tangan dan bersedekap.', ranges: { sb: { label: '7–8', min: 7, max: 8 }, b: { label: '6', min: 6, max: 6 }, c: { label: '4–5', min: 4, max: 5 }, k: { label: '0–3', min: 0, max: 3 } } },
  { id: 2, code: 'K2', title: "Qiyam: doa iftitah, ta'awudz, Al-Fatihah, dan surah pendek", max: 14, kbc: ['Cinta Allah dan Rasul-Nya', 'Cinta Ilmu'], indicator: "Peserta didik dapat membaca doa iftitah, ta'awudz, Al-Fatihah, dan surah pendek dengan lancar, fasih, dan sesuai tajwid.", observed: "Bacaan doa iftitah, ta'awudz, Al-Fatihah (makhraj, tajwid, tasydid), dan surah pendek pada rakaat 1 dan 2.", ranges: { sb: { label: '13–14', min: 13, max: 14 }, b: { label: '10–12', min: 10, max: 12 }, c: { label: '6–9', min: 6, max: 9 }, k: { label: '0–5', min: 0, max: 5 } } },
  { id: 3, code: 'K3', title: "Ruku' dan i'tidal", max: 10, kbc: ['Cinta Diri'], indicator: "Peserta didik dapat melakukan ruku' dan i'tidal dengan gerakan, bacaan, dan tuma'ninah yang benar.", observed: "Gerakan ruku', tasbih ruku', bangkit i'tidal, bacaan i'tidal, dan tuma'ninah.", ranges: { sb: { label: '9–10', min: 9, max: 10 }, b: { label: '7–8', min: 7, max: 8 }, c: { label: '5–6', min: 5, max: 6 }, k: { label: '0–4', min: 0, max: 4 } } },
  { id: 4, code: 'K4', title: 'Sujud dan duduk antara dua sujud', max: 10, kbc: ['Cinta Diri'], indicator: "Peserta didik dapat melakukan sujud dan duduk antara dua sujud pada kedua rakaat dengan gerakan, bacaan, dan tuma'ninah yang benar.", observed: "Sujud pada anggota sujud, tasbih sujud, duduk iftirasy, bacaan duduk antara dua sujud, dan tuma'ninah.", ranges: { sb: { label: '9–10', min: 9, max: 10 }, b: { label: '7–8', min: 7, max: 8 }, c: { label: '5–6', min: 5, max: 6 }, k: { label: '0–4', min: 0, max: 4 } } },
  { id: 5, code: 'K5', title: 'Doa qunut', max: 18, kbc: ['Cinta Allah dan Rasul-Nya', 'Cinta Ilmu'], indicator: "Peserta didik dapat membaca doa qunut pada i'tidal rakaat kedua dengan sikap yang benar, hafal, fasih, dan lancar.", observed: "Qunut dibaca pada i'tidal rakaat kedua, posisi tangan menengadah, hafal lafal doa, fasih, lancar, dan tertib urutan.", specialNote: "Kriteria Khusus Qunut (Maks 18): [16–18 SB] Dibaca i'tidal rakaat ke-2, tangan menengadah, hafal utuh, fasih, lancar tanpa dibantu | [12–15 B] Waktu & sikap benar, 1–2 kekeliruan kecil diperbaiki sendiri | [8–11 C] Sering terhenti, urutan tertukar, atau dibantu 1–2 kali | [0–7 K] Belum hafal, salah tempat, atau tidak membaca.", ranges: { sb: { label: '16–18', min: 16, max: 18 }, b: { label: '12–15', min: 12, max: 15 }, c: { label: '8–11', min: 8, max: 11 }, k: { label: '0–7', min: 0, max: 7 } } },
  { id: 6, code: 'K6', title: 'Tasyahud akhir, shalawat, doa, dan salam', max: 14, kbc: ['Cinta Allah dan Rasul-Nya'], indicator: 'Peserta didik dapat melakukan duduk tasyahud akhir dan membaca tasyahud, shalawat, doa, serta salam dengan benar.', observed: 'Duduk tawarruk, bacaan tasyahud akhir, shalawat, doa sebelum salam, dan salam ke kanan dan kiri.', ranges: { sb: { label: '13–14', min: 13, max: 14 }, b: { label: '10–12', min: 10, max: 12 }, c: { label: '6–9', min: 6, max: 9 }, k: { label: '0–5', min: 0, max: 5 } } },
  { id: 7, code: 'K7', title: "Ketertiban rukun dan tuma'ninah", max: 12, kbc: ['Cinta Diri'], indicator: "Peserta didik dapat melaksanakan sholat Subuh dua rakaat dengan urutan rukun yang tertib dan tuma'ninah.", observed: "Urutan rukun sholat, tuma'ninah pada setiap rukun, jumlah rakaat dua, dan tidak banyak bergerak di luar gerakan sholat.", ranges: { sb: { label: '11–12', min: 11, max: 12 }, b: { label: '8–10', min: 8, max: 10 }, c: { label: '5–7', min: 5, max: 7 }, k: { label: '0–4', min: 0, max: 4 } } },
  { id: 8, code: 'K8', title: 'Fashahah, kelancaran, dan adab', max: 8, kbc: ['Cinta Diri dan Sesama'], indicator: 'Peserta didik menunjukkan bacaan yang fasih, sikap khusyuk, dan adab sholat yang baik selama ujian.', observed: 'Kefasihan seluruh bacaan, ketenangan, pandangan ke tempat sujud, pakaian bersih dan menutup aurat, serta sikap santun.', ranges: { sb: { label: '7–8', min: 7, max: 8 }, b: { label: '6', min: 6, max: 6 }, c: { label: '4–5', min: 4, max: 5 }, k: { label: '0–3', min: 0, max: 3 } } },
  { id: 9, code: 'K9', title: 'Pemahaman lisan', max: 6, kbc: ['Cinta Ilmu'], indicator: 'Peserta didik dapat menjawab pertanyaan lisan tentang jumlah rakaat, waktu, dan ketentuan qunut pada sholat Subuh.', observed: 'Menjawab dua pertanyaan lisan tentang sholat Subuh dan qunut.', ranges: { sb: { label: '6', min: 6, max: 6 }, b: { label: '4–5', min: 4, max: 5 }, c: { label: '3', min: 3, max: 3 }, k: { label: '0–2', min: 0, max: 2 } } },
];

export function getIbadahCompLevel(comp, score) {
  if (score >= comp.ranges.sb.min) return { label: 'Sangat Baik', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
  if (score >= comp.ranges.b.min) return { label: 'Baik', badgeClass: 'bg-sky-50 text-sky-800 border-sky-200' };
  if (score >= comp.ranges.c.min) return { label: 'Cukup', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' };
  return { label: 'Kurang', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' };
}

export function calcIbadah(scoresArr = [], kkm = 66) {
  const total = scoresArr.reduce((acc, v) => acc + (Number(v) || 0), 0);
  if (total >= 86) {
    return { finalScore: total, predikat: 'Sangat Baik (A)', isTuntas: total >= kkm, statusLabel: 'Tuntas', tindakLanjut: 'Pengayaan: menjadi teman sebaya pembimbing praktik sholat bagi teman sekelas.', colorClass: 'text-emerald-700', bgClass: 'bg-emerald-50 border-emerald-200 text-emerald-900', barColor: 'bg-emerald-600' };
  }
  if (total >= 66) {
    return { finalScore: total, predikat: 'Baik (B)', isTuntas: total >= kkm, statusLabel: 'Tuntas', tindakLanjut: 'Tidak perlu remedial (pertahankan ketertiban dan kekhusyukan sholat).', colorClass: 'text-sky-700', bgClass: 'bg-sky-50 border-sky-200 text-sky-900', barColor: 'bg-sky-600' };
  }
  if (total >= 41) {
    return { finalScore: total, predikat: 'Cukup (C)', isTuntas: false, statusLabel: 'Belum Tuntas', tindakLanjut: 'Remedial parsial: mengulang praktik pada komponen yang belum tuntas.', colorClass: 'text-amber-700', bgClass: 'bg-amber-50 border-amber-200 text-amber-900', barColor: 'bg-amber-500' };
  }
  return { finalScore: total, predikat: 'Kurang (D)', isTuntas: false, statusLabel: 'Belum Tuntas', tindakLanjut: 'Remedial total: bimbingan praktik sholat dari awal dan ujian ulang.', colorClass: 'text-rose-700', bgClass: 'bg-rose-50 border-rose-200 text-rose-900', barColor: 'bg-rose-600' };
}

// =========================================================================
// 4. HADIS ARBAIN RUBRIC & CALCULATIONS
// =========================================================================
export const HADIS_BAB_LIST = [
  'Bab 1: Niat dan Keikhlasan (Hadis ke-1)',
  'Bab 2: Kebersihan (Hadis ke-23)',
  'Bab 3: Meninggalkan Hal yang Sia-sia (Hadis ke-12)',
  'Bab 4: Birrul Walidain (Berbakti kepada Orang Tua)',
  'Bab 5: Memuliakan Tetangga dan Tamu (Hadis ke-15)',
  'Bab 6: Menjaga Lisan',
  'Bab 7: Kasih Sayang Lintas Usia',
  'Bab 1 – 7 (Acak Terpadu)',
];

export function calcHadis(a1, a2, a3, b1, b2, b3, kkm = 75) {
  const nyoretScore =
    Math.round(((Number(a1) || 0) * 0.25 + (Number(a2) || 0) * 0.15 + (Number(a3) || 0) * 0.1) * 100) / 100;
  const mengartikanScore =
    Math.round(((Number(b1) || 0) * 0.25 + (Number(b2) || 0) * 0.15 + (Number(b3) || 0) * 0.1) * 100) / 100;
  const finalScore = Math.round((nyoretScore + mengartikanScore) * 100) / 100;

  let grade = 'D';
  let arabicPredikat = 'Maqbul';
  let badgeClass = 'bg-rose-50 text-rose-700 border-rose-200';
  if (finalScore >= 90) {
    grade = 'A';
    arabicPredikat = 'Mumtaz';
    badgeClass = 'bg-emerald-50 text-emerald-800 border-emerald-200';
  } else if (finalScore >= 80) {
    grade = 'B';
    arabicPredikat = 'Jayyid Jiddan';
    badgeClass = 'bg-teal-50 text-teal-800 border-teal-200';
  } else if (finalScore >= 70) {
    grade = 'C';
    arabicPredikat = 'Jayyid';
    badgeClass = 'bg-amber-50 text-amber-800 border-amber-200';
  }

  const isTuntas = finalScore >= kkm;
  return {
    nyoretScore,
    mengartikanScore,
    finalScore,
    grade,
    arabicPredikat,
    fullPredikat: `${grade} (${arabicPredikat})`,
    badgeClass,
    isTuntas,
    statusText: isTuntas ? 'TUNTAS' : 'BELUM TUNTAS',
  };
}

export function generateHadisDesc(nama, bab, a1, a2, a3, b1, b2, b3, kkm = 75) {
  const res = calcHadis(a1, a2, a3, b1, b2, b3, kkm);
  const studentName = (nama || 'Peserta didik').trim();
  const materiLabel = bab || 'Bab 1 – 7 Hadis Arbain an-Nawawi';
  const nyoretAvg = ((Number(a1) || 0) * 25 + (Number(a2) || 0) * 15 + (Number(a3) || 0) * 10) / 50;
  const mengartikanAvg = ((Number(b1) || 0) * 25 + (Number(b2) || 0) * 15 + (Number(b3) || 0) * 10) / 50;

  const nyoretText =
    nyoretAvg >= 90
      ? 'sangat terampil dalam nyoret (menuliskan makna kata pada teks Arab sesuai kedudukan katanya) dengan tulisan yang rapi dan jelas'
      : nyoretAvg >= 80
      ? 'mampu menuliskan makna (nyoret) pada setiap kata sesuai kedudukan kalimat dengan baik dan rapi'
      : nyoretAvg >= 70
      ? 'cukup mampu menuliskan makna kata (nyoret), namun perlu meningkatkan ketelitian pada kedudukan kata dan kerapian tulisan'
      : 'masih memerlukan bimbingan dalam menuliskan makna kata (nyoret) sesuai kedudukan kata dalam susunan kalimat';

  const mengartikanText =
    mengartikanAvg >= 90
      ? 'serta sangat fasih membaca teks berharakat benar, menerjemahkan ke dalam bahasa Indonesia, dan menjelaskan pesan hadis dengan sangat baik.'
      : mengartikanAvg >= 80
      ? 'serta lancar membaca teks Arab sesuai harakat, tepat dalam menerjemahkan, dan mampu menjelaskan pesan hadis yang terkandung.'
      : mengartikanAvg >= 70
      ? 'serta cukup baik dalam membaca dan mengartikan teks secara lisan, namun perlu memperdalam pemahaman pesan hadis.'
      : 'serta perlu berlatih lebih intensif dalam ketepatan harakat bacaan, penerjemahan lisan, dan pemahaman pesan hadis.';

  return `Pada asesmen praktik Hadis Arbain an-Nawawi (${materiLabel}), Ananda ${studentName} meraih predikat ${res.fullPredikat}, ${nyoretText}, ${mengartikanText}`;
}

// =========================================================================
// SHARED UTILITIES
// =========================================================================
export function formatIndonesianDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export function downloadCSV(filename, headers, rows) {
  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

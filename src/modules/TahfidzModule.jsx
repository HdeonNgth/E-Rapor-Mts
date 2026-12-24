import React, { useState, useMemo, useEffect } from 'react';
import {
  Save,
  Printer,
  Download,
  Search,
  Edit3,
  Eraser,
  X,
  CheckCheck,
  BookOpen,
  Table2,
  RotateCcw,
} from 'lucide-react';
import { ROMBEL_LIST, ROMBEL_CONFIG } from '../data/students';
import { ALL_SURAHS, JUZ_30_LIST, JUZ_29_LIST, analyzeSurahProgress } from '../data/surahs';
import {
  TAHFIDZ_ASPECTS,
  getTahfidzRubricDesc,
  calcTahfidz,
  downloadCSV,
} from '../data/rubrics';
import MadrasahLogo from '../components/MadrasahLogo';

const KBC_OPTIONS = [
  'Cinta Allah dan Rasul-Nya',
  "Cinta Ilmu dan Cinta Al-Qur'an",
  'Cinta Diri dan Sesama',
  'Cinta Lingkungan',
  'Cinta Tanah Air',
];

export default function TahfidzModule({
  students,
  assessments,
  settings,
  onSaveAssessment,
  onDeleteAssessment,
  initialSelection,
  showToast,
}) {
  const [subTab, setSubTab] = useState('input');
  const [activeKelas, setActiveKelas] = useState(initialSelection?.kelas || 'VII A');
  const [selectedStudentId, setSelectedStudentId] = useState(initialSelection?.studentId || '');

  const [scores, setScores] = useState({ a1: 21, a2: 13, a3: 9, b1: 21, b2: 13, b3: 9 });
  const [surahProgress, setSurahProgress] = useState({});
  const [surahUjian, setSurahUjian] = useState('');
  const [kbc, setKbc] = useState('Cinta Allah dan Rasul-Nya');
  const [deskripsi, setDeskripsi] = useState('');
  const [manualDesc, setManualDesc] = useState(false);

  const [juzFilter, setJuzFilter] = useState('ALL');
  const [surahSearch, setSurahSearch] = useState('');

  const [legerKelas, setLegerKelas] = useState(initialSelection?.kelas || 'VII A');
  const [legerStatus, setLegerStatus] = useState('ALL');
  const [legerSearch, setLegerSearch] = useState('');
  const [printStudent, setPrintStudent] = useState(null);
  const [saving, setSaving] = useState(false);

  const classStudents = useMemo(
    () => students.filter((s) => s.kelas === activeKelas),
    [students, activeKelas]
  );

  useEffect(() => {
    if (initialSelection?.studentId) {
      loadStudent(initialSelection.studentId);
      if (initialSelection.kelas) {
        setActiveKelas(initialSelection.kelas);
        setLegerKelas(initialSelection.kelas);
      }
    } else if (!selectedStudentId && classStudents.length > 0) {
      loadStudent(classStudents[0].id);
    }
  }, [initialSelection, activeKelas]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  const rombelCfg = ROMBEL_CONFIG[selectedStudent?.kelas || activeKelas] || ROMBEL_CONFIG['VII A'];

  function loadStudent(sid) {
    setSelectedStudentId(sid);
    const st = students.find((x) => x.id === sid);
    if (st) setActiveKelas(st.kelas);
    const rec = assessments[sid];
    if (rec && rec.scores) {
      setScores({
        a1: rec.scores.a1 ?? 0,
        a2: rec.scores.a2 ?? 0,
        a3: rec.scores.a3 ?? 0,
        b1: rec.scores.b1 ?? 0,
        b2: rec.scores.b2 ?? 0,
        b3: rec.scores.b3 ?? 0,
      });
      setSurahProgress(rec.extra?.surahProgress || {});
      setSurahUjian(rec.extra?.surahUjian || '');
      setKbc(rec.extra?.kbc || 'Cinta Allah dan Rasul-Nya');
      setDeskripsi(rec.deskripsi || '');
      setManualDesc(Boolean(rec.deskripsi));
    } else {
      setScores({ a1: 21, a2: 13, a3: 9, b1: 21, b2: 13, b3: 9 });
      setSurahProgress({});
      setSurahUjian('');
      setKbc('Cinta Allah dan Rasul-Nya');
      setDeskripsi('');
      setManualDesc(false);
    }
  }

  const liveEval = useMemo(() => calcTahfidz(scores, Number(settings.kkm) || 66), [scores, settings.kkm]);
  const liveProg = useMemo(
    () => analyzeSurahProgress(surahProgress, rombelCfg.targetCount),
    [surahProgress, rombelCfg.targetCount]
  );

  function buildAutoDesc(st, sc, prog, kbcVal) {
    const ev = calcTahfidz(sc, Number(settings.kkm) || 66);
    const nama = st?.nama || 'Ananda';
    const target = ROMBEL_CONFIG[st?.kelas || 'VII A']?.targetCount || 24;
    const juz29Clause =
      prog.juz29DoneCount > 0
        ? ` serta pencapaian akselerasi Juz 29 sebanyak ${prog.juz29DoneCount}/11 surat (${prog.rangeJuz29Str})`
        : '';
    if (ev.finalScore >= 86) {
      return `Alhamdulillah, ${nama} meraih predikat ${ev.predikat} dengan capaian hafalan Juz 30 sebanyak ${prog.juz30DoneCount}/${target} surat target (${prog.rangeJuz30Str})${juz29Clause}. Pelafalan tartil sesuai kaidah tajwid dan makharijul huruf, serta meneladani karakter ${kbcVal}.`;
    }
    if (ev.finalScore >= 66) {
      return `${nama} dinyatakan ${ev.status} (${ev.predikat}) dengan penguasaan hafalan Juz 30 sebanyak ${prog.juz30DoneCount}/${target} surat target (${prog.rangeJuz30Str})${juz29Clause} dan mengamalkan nilai ${kbcVal}. Terus tingkatkan muraja'ah harian agar semakin mutqin.`;
    }
    if (ev.finalScore >= 41) {
      return `${nama} telah menyetorkan ${prog.juz30DoneCount}/${target} surat target Juz 30 (${prog.rangeJuz30Str})${juz29Clause}, namun masih memerlukan remedial parsial pada kelancaran sambung ayat dan ketepatan hukum tajwid/waqaf-ibtida'.`;
    }
    return `${nama} baru menuntaskan ${prog.juz30DoneCount}/${target} surat target Juz 30 dan memerlukan bimbingan intensif melalui metode talaqqi serta tahsin per ayat bersama guru pembimbing tahfidz.`;
  }

  useEffect(() => {
    if (!manualDesc && selectedStudent) {
      setDeskripsi(buildAutoDesc(selectedStudent, scores, liveProg, kbc));
    }
  }, [scores, surahProgress, kbc, selectedStudent, manualDesc]);

  function setSingleSurah(no, st) {
    setSurahProgress((prev) => {
      const next = { ...prev };
      if (st === 'Belum') delete next[String(no)];
      else next[String(no)] = st;
      return next;
    });
  }

  function bulkSurah(mode) {
    const next = { ...surahProgress };
    if (mode === 'target-mutqin') {
      JUZ_30_LIST.forEach((item) => {
        if (item.idx <= rombelCfg.targetCount) next[String(item.no)] = 'Mutqin';
      });
      showToast(`Mutqin ditandai pada ${rombelCfg.targetCount} surat target kelas.`);
    } else if (mode === 'target-tuntas') {
      JUZ_30_LIST.forEach((item) => {
        if (item.idx <= rombelCfg.targetCount) next[String(item.no)] = 'Tuntas';
      });
      showToast(`Tuntas ditandai pada ${rombelCfg.targetCount} surat target kelas.`);
    } else if (mode === 'juz30') {
      JUZ_30_LIST.forEach((item) => { next[String(item.no)] = 'Mutqin'; });
      showToast('Seluruh 37 surat Juz 30 ditandai Mutqin!');
    } else if (mode === 'juz29') {
      JUZ_29_LIST.forEach((item) => { next[String(item.no)] = 'Mutqin'; });
      showToast('Seluruh 11 surat Juz 29 ditandai Mutqin!');
    } else {
      setSurahProgress({});
      showToast('Status 48 surat direset.', 'info');
      return;
    }
    setSurahProgress(next);
  }

  async function handleSave(andPrint = false, moveNext = false) {
    if (!selectedStudent) return;
    setSaving(true);
    const ev = calcTahfidz(scores, Number(settings.kkm) || 66);
    const finalDesc = deskripsi.trim() || buildAutoDesc(selectedStudent, scores, liveProg, kbc);

    await onSaveAssessment('tahfidz', selectedStudent.id, {
      scores,
      extra: {
        surahProgress,
        surahUjian: surahUjian.trim() || "Surah Undian & Tasmi' Juz 30 / 29",
        kbc,
      },
      final_score: ev.finalScore,
      predikat: ev.predikat,
      is_tuntas: ev.isTuntas,
      deskripsi: finalDesc,
    });
    setSaving(false);
    if (andPrint) {
      setPrintStudent(selectedStudent);
    } else if (moveNext) {
      const idx = classStudents.findIndex((s) => s.id === selectedStudent.id);
      if (idx >= 0 && idx < classStudents.length - 1) {
        loadStudent(classStudents[idx + 1].id);
      } else {
        showToast('Sudah di santri terakhir pada rombel ini.', 'info');
      }
    }
  }

  const visibleSurahs = useMemo(() => {
    const q = surahSearch.trim().toLowerCase();
    return ALL_SURAHS.filter((item) => {
      if (juzFilter === '30' && item.juz !== 30) return false;
      if (juzFilter === '29' && item.juz !== 29) return false;
      if (q && !item.latin.toLowerCase().includes(q) && !String(item.no).includes(q)) return false;
      return true;
    });
  }, [juzFilter, surahSearch]);

  const legerList = useMemo(() => {
    const q = legerSearch.trim().toLowerCase();
    return students.filter((s) => {
      const rec = assessments[s.id];
      const matchClass = legerKelas === 'ALL' || s.kelas === legerKelas;
      const matchSt =
        legerStatus === 'ALL' || (legerStatus === 'GRADED' ? Boolean(rec) : !rec);
      const matchQ = !q || s.nama.toLowerCase().includes(q) || (s.nis && s.nis.toLowerCase().includes(q));
      return matchClass && matchSt && matchQ;
    });
  }, [students, assessments, legerKelas, legerStatus, legerSearch]);

  function handleExportCSV() {
    const headers = [
      'No', 'NIS Lokal', 'Nama Peserta Didik', 'JK', 'Kelas', 'Wali Kelas',
      'Juz 30 (37)', 'Juz 29 (11)', 'Total Surat (48)', 'Ringkasan Rentang',
      'A1 (25)', 'A2 (15)', 'A3 (10)', 'B1 (25)', 'B2 (15)', 'B3 (10)',
      'Nilai Akhir', 'Predikat KKTP', 'Status', 'Dimensi KBC',
    ];
    const rows = legerList.map((s, idx) => {
      const rec = assessments[s.id];
      const cfg = ROMBEL_CONFIG[s.kelas] || ROMBEL_CONFIG['VII A'];
      const prog = analyzeSurahProgress(rec?.extra?.surahProgress || {}, cfg.targetCount);
      const sc = rec?.scores;
      return [
        idx + 1, `"${s.nis || '-'}"`, `"${s.nama.replace(/"/g, '""')}"`, `"${s.jk}"`,
        `"${s.kelas}"`, `"${cfg.waliKelas}"`,
        prog.juz30DoneCount, prog.juz29DoneCount, prog.totalDone, `"${prog.combinedRangeStr}"`,
        sc ? sc.a1 : '-', sc ? sc.a2 : '-', sc ? sc.a3 : '-',
        sc ? sc.b1 : '-', sc ? sc.b2 : '-', sc ? sc.b3 : '-',
        rec ? Number(rec.final_score) : '-',
        rec ? `"${rec.predikat}"` : '"Belum Dinilai"',
        rec ? `"${rec.is_tuntas ? 'Tuntas' : 'Belum Tuntas'}"` : '"-"',
        `"${rec?.extra?.kbc || '-'}"`,
      ];
    });
    downloadCSV(`Leger_Tahfidz_MTs_Darul_Irfan_${legerKelas.replace(/\s+/g, '_')}.csv`, headers, rows);
    showToast(`Leger Tahfidz (${legerList.length} santri) berhasil diunduh.`);
  }

  return (
    <div className="space-y-5">
      {/* Sub-navigation Pill */}
      <div className="bg-white rounded-[24px] p-4 shadow-soft border border-black/[0.04] flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="inline-flex bg-[#F3F3EE] p-1 rounded-full gap-1">
          <button
            onClick={() => setSubTab('input')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
              subTab === 'input' ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Input Nilai &amp; 48 Surat
          </button>
          <button
            onClick={() => setSubTab('leger')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
              subTab === 'leger' ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            Leger &amp; Capaian Surat ({Object.keys(assessments).length}/{students.length})
          </button>
        </div>
        <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-3 py-1 rounded-full">
          Penguji: {settings.guru || 'Ustadz Nurul Abror, S.Ag'} • KKTP ≥ 66
        </span>
      </div>

      {subTab === 'input' ? (
        <div className="space-y-5 no-print">
          {/* Student Selector Bar */}
          <div className="bg-white rounded-[24px] p-5 shadow-soft border border-black/[0.04] space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold text-zinc-500 mb-1">1. Pilih Kelas / Rombel</label>
                <select
                  value={activeKelas}
                  onChange={(e) => {
                    const k = e.target.value;
                    setActiveKelas(k);
                    setLegerKelas(k);
                    const first = students.find((s) => s.kelas === k);
                    if (first) loadStudent(first.id);
                  }}
                  className="w-full px-3 py-2.5 text-xs font-bold rounded-xl bg-[#F8F8F5] border border-zinc-200 outline-none"
                >
                  {ROMBEL_LIST.map((r) => (
                    <option key={r} value={r}>{r} — Target {ROMBEL_CONFIG[r].targetCount} Surat</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-5">
                <label className="block text-[11px] font-bold text-zinc-500 mb-1">2. Pilih Nama Santri</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => loadStudent(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs font-semibold rounded-xl bg-[#F8F8F5] border border-zinc-200 outline-none"
                >
                  {classStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.no_absen}. {s.nama} {assessments[s.id] ? `✓ [Nilai: ${Number(assessments[s.id].final_score)}]` : '• [Belum Dinilai]'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-4">
                <label className="block text-[11px] font-bold text-zinc-500 mb-1">3. Dimensi Panca Cinta (KBC)</label>
                <select
                  value={kbc}
                  onChange={(e) => setKbc(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs font-semibold rounded-xl bg-[#F8F8F5] border border-zinc-200 outline-none"
                >
                  {KBC_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            </div>
            {selectedStudent && (
              <div className="bg-[#F2FAF5] border border-emerald-200/80 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <strong className="text-zinc-900">{selectedStudent.nama}</strong> ({selectedStudent.jk}) •{' '}
                  <strong className="text-emerald-800">{selectedStudent.kelas}</strong> • Wali: {rombelCfg.waliKelas}
                </div>
                <span className="font-bold text-amber-800">Target Wajib: {rombelCfg.targetLabel}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Left: 6 Aspects */}
            <div className="xl:col-span-5 bg-white rounded-[26px] p-5 shadow-soft border border-black/[0.04] space-y-3.5">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-800">
                  Bagian A: Setoran Hafalan (Maks 50)
                </h3>
                <span className="text-xs font-bold text-emerald-700">
                  Subtotal: {scores.a1 + scores.a2 + scores.a3}/50
                </span>
              </div>

              {TAHFIDZ_ASPECTS.filter((a) => a.group === 'A').map((asp) => (
                <div key={asp.key} className="bg-[#F8F8F5] p-3 rounded-2xl border border-black/[0.04]">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-zinc-800">{asp.label}</p>
                      <p className="text-[11px] text-zinc-500">{asp.desc}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        min="0"
                        max={asp.max}
                        value={scores[asp.key]}
                        onChange={(e) => {
                          let v = parseInt(e.target.value, 10);
                          if (isNaN(v) || v < 0) v = 0;
                          if (v > asp.max) v = asp.max;
                          setScores({ ...scores, [asp.key]: v });
                        }}
                        className="w-16 text-center text-sm font-extrabold py-1.5 rounded-xl bg-white border border-zinc-300 focus:border-zinc-900 outline-none"
                      />
                      <span className="text-[11px] font-bold text-zinc-400">/{asp.max}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                    {getTahfidzRubricDesc(asp.key, scores[asp.key])}
                  </p>
                </div>
              ))}

              <div className="flex items-center justify-between border-b border-zinc-100 pb-2 pt-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-800">
                  Bagian B: Tajwid, Makhraj &amp; Adab (Maks 50)
                </h3>
                <span className="text-xs font-bold text-amber-700">
                  Subtotal: {scores.b1 + scores.b2 + scores.b3}/50
                </span>
              </div>

              {TAHFIDZ_ASPECTS.filter((a) => a.group === 'B').map((asp) => (
                <div key={asp.key} className="bg-[#F8F8F5] p-3 rounded-2xl border border-black/[0.04]">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-zinc-800">{asp.label}</p>
                      <p className="text-[11px] text-zinc-500">{asp.desc}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        min="0"
                        max={asp.max}
                        value={scores[asp.key]}
                        onChange={(e) => {
                          let v = parseInt(e.target.value, 10);
                          if (isNaN(v) || v < 0) v = 0;
                          if (v > asp.max) v = asp.max;
                          setScores({ ...scores, [asp.key]: v });
                        }}
                        className="w-16 text-center text-sm font-extrabold py-1.5 rounded-xl bg-white border border-zinc-300 focus:border-zinc-900 outline-none"
                      />
                      <span className="text-[11px] font-bold text-zinc-400">/{asp.max}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-amber-800 font-semibold mt-1">
                    {getTahfidzRubricDesc(asp.key, scores[asp.key])}
                  </p>
                </div>
              ))}

              <div>
                <label className="block text-[11px] font-bold text-zinc-600 mb-1">Materi Surah Undian</label>
                <input
                  type="text"
                  value={surahUjian}
                  onChange={(e) => setSurahUjian(e.target.value)}
                  placeholder="Contoh: QS. Ad-Dhuha, QS. Al-Mulk & Tasmi'"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#F8F8F5] border border-zinc-200 outline-none"
                />
              </div>

              {/* Live Result Card */}
              <div className="bg-zinc-900 text-white p-4 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-zinc-400">Nilai Akhir Praktik Lisan</p>
                    <p className="text-3xl font-extrabold text-amber-300">
                      {liveEval.finalScore}<span className="text-sm font-normal text-zinc-400">/100</span>
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${liveEval.isTuntas ? 'bg-emerald-400 text-zinc-950' : 'bg-rose-400 text-zinc-950'}`}>
                    {liveEval.isTuntas ? 'TUNTAS' : 'BELUM TUNTAS'}
                  </span>
                </div>
                <p className="text-xs font-bold text-emerald-300">{liveEval.predikat}</p>
                <p className="text-[11px] text-zinc-300">{liveEval.tindakLanjut}</p>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[11px] font-bold text-zinc-600">Deskripsi Raport (KBC)</label>
                  <button
                    type="button"
                    onClick={() => {
                      setManualDesc(false);
                      if (selectedStudent) setDeskripsi(buildAutoDesc(selectedStudent, scores, liveProg, kbc));
                    }}
                    className="text-[11px] font-bold text-emerald-700 hover:underline"
                  >
                    Perbarui Otomatis
                  </button>
                </div>
                <textarea
                  rows="3"
                  value={deskripsi}
                  onChange={(e) => {
                    setDeskripsi(e.target.value);
                    setManualDesc(true);
                  }}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#F8F8F5] border border-zinc-200 outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(false, false)}
                  className="flex-1 py-3 px-3 rounded-full bg-zinc-900 hover:bg-[#2D6A4F] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(false, true)}
                  className="flex-1 py-3 px-3 rounded-full bg-[#2D6A4F] hover:bg-[#1f4e39] text-white text-xs font-bold transition flex items-center justify-center gap-1 disabled:opacity-60"
                >
                  Simpan &amp; Lanjut →
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(true, false)}
                  className="px-4 py-3 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Cetak
                </button>
              </div>
            </div>

            {/* Right: 48-Surah Matrix */}
            <div className="xl:col-span-7 bg-white rounded-[26px] p-5 shadow-soft border border-black/[0.04] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3">
                <div>
                  <h3 className="text-base font-extrabold text-zinc-900">Matriks 48 Surat (Juz 30 &amp; Juz 29)</h3>
                  <p className="text-xs text-zinc-500">Juz 30 (37 Surat) • Juz 29 (11 Surat: Al-Mursalat s.d. Al-Mulk)</p>
                </div>
                <div className="bg-[#F2FAF5] border border-emerald-200 rounded-2xl px-3.5 py-2 text-xs font-bold text-emerald-900">
                  Juz 30: {liveProg.juz30DoneCount}/37 • Juz 29: <span className="text-amber-700">{liveProg.juz29DoneCount}/11</span> • Total: {liveProg.totalDone}/48
                </div>
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex justify-between text-[11px] font-bold text-zinc-600 mb-1">
                  <span className="truncate">{liveProg.combinedRangeStr}</span>
                  <span className="text-emerald-700 shrink-0 ml-2">{liveProg.pctTarget}% Target Wajib</span>
                </div>
                <div className="w-full h-2.5 bg-[#F3F3EE] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#5C8D73] to-amber-500 rounded-full transition-all"
                    style={{ width: `${liveProg.pctTarget}%` }}
                  />
                </div>
              </div>

              {/* Bulk Actions + Filter */}
              <div className="bg-[#F8F8F5] p-3 rounded-2xl space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => bulkSurah('target-mutqin')} className="px-2.5 py-1.5 rounded-full bg-zinc-900 text-white text-[11px] font-bold flex items-center gap-1">
                    <CheckCheck className="w-3 h-3" /> Mutqin Target ({rombelCfg.targetCount})
                  </button>
                  <button type="button" onClick={() => bulkSurah('target-tuntas')} className="px-2.5 py-1.5 rounded-full bg-teal-700 text-white text-[11px] font-bold">
                    Tuntas Target
                  </button>
                  <button type="button" onClick={() => bulkSurah('juz30')} className="px-2.5 py-1.5 rounded-full bg-emerald-700 text-white text-[11px] font-bold">
                    Lulus Juz 30 (37)
                  </button>
                  <button type="button" onClick={() => bulkSurah('juz29')} className="px-2.5 py-1.5 rounded-full bg-amber-600 text-white text-[11px] font-bold">
                    Lulus Juz 29 (11)
                  </button>
                  <button type="button" onClick={() => bulkSurah('reset')} className="px-2.5 py-1.5 rounded-full bg-white border border-zinc-300 text-zinc-700 text-[11px] font-bold flex items-center gap-1">
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200/80">
                  <div className="flex gap-1">
                    {[
                      { id: 'ALL', label: 'Semua (48)' },
                      { id: '30', label: 'Juz 30 (37)' },
                      { id: '29', label: 'Juz 29 (11)' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setJuzFilter(f.id)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          juzFilter === f.id ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-600 border border-zinc-200'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="relative w-full sm:w-48">
                    <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={surahSearch}
                      onChange={(e) => setSurahSearch(e.target.value)}
                      placeholder="Cari surat..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-full bg-white border border-zinc-200 text-xs outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Surah List */}
              <div className="max-h-[600px] overflow-y-auto pr-1 space-y-2">
                {visibleSurahs.map((item) => {
                  const st = surahProgress[String(item.no)] || 'Belum';
                  return (
                    <div
                      key={item.no}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-2xl border ${
                        item.juz === 29
                          ? 'bg-amber-50/40 border-amber-200/80'
                          : item.idx <= rombelCfg.targetCount
                          ? 'bg-[#F2FAF5]/60 border-emerald-200/70'
                          : 'bg-white border-zinc-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-7 h-7 rounded-xl text-[11px] font-extrabold flex items-center justify-center shrink-0 ${
                            item.juz === 29
                              ? 'bg-amber-600 text-white'
                              : item.idx <= rombelCfg.targetCount
                              ? 'bg-[#2D6A4F] text-white'
                              : 'bg-zinc-200 text-zinc-700'
                          }`}
                        >
                          {item.idx}
                        </span>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-xs text-zinc-900">QS. {item.latin}</span>
                          <span className="font-arabic text-base font-bold text-emerald-900 leading-none">{item.arab}</span>
                          <span className="text-[10px] text-zinc-500">Juz {item.juz} • {item.ayat} Ayat</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 self-end sm:self-center">
                        {['Mutqin', 'Tuntas', 'Proses', 'Belum'].map((opt) => {
                          const active = st === opt;
                          let cls = 'bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-100';
                          if (active) {
                            if (opt === 'Mutqin') cls = 'bg-[#2D6A4F] text-white border-[#2D6A4F]';
                            else if (opt === 'Tuntas') cls = 'bg-teal-600 text-white border-teal-600';
                            else if (opt === 'Proses') cls = 'bg-amber-500 text-white border-amber-500';
                            else cls = 'bg-zinc-700 text-white border-zinc-700';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setSingleSurah(item.no, opt)}
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold transition ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* TAB LEGER TAHFIDZ */
        <div className="bg-white rounded-[26px] shadow-soft border border-black/[0.04] overflow-hidden no-print">
          <div className="p-5 border-b border-zinc-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={legerKelas}
                onChange={(e) => setLegerKelas(e.target.value)}
                className="px-3.5 py-2 rounded-full bg-[#F8F8F5] border border-zinc-200 text-xs font-bold outline-none"
              >
                <option value="ALL">Semua Kelas ({students.length})</option>
                {ROMBEL_LIST.map((r) => <option key={r} value={r}>Kelas {r}</option>)}
              </select>
              <select
                value={legerStatus}
                onChange={(e) => setLegerStatus(e.target.value)}
                className="px-3.5 py-2 rounded-full bg-[#F8F8F5] border border-zinc-200 text-xs font-semibold outline-none"
              >
                <option value="ALL">Semua Status</option>
                <option value="GRADED">Sudah Dinilai</option>
                <option value="UNGRADED">Belum Dinilai</option>
              </select>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={legerSearch}
                  onChange={(e) => setLegerSearch(e.target.value)}
                  placeholder="Cari santri..."
                  className="pl-8 pr-3 py-2 rounded-full bg-[#F8F8F5] border border-zinc-200 text-xs outline-none"
                />
              </div>
            </div>
            <button
              onClick={handleExportCSV}
              className="px-4 py-2 rounded-full bg-zinc-900 hover:bg-[#2D6A4F] text-white text-xs font-bold transition flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export Leger CSV
            </button>
          </div>

          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-[#F8F8F5] text-[11px] uppercase text-zinc-500 font-bold border-b border-zinc-200">
                <tr>
                  <th className="py-3 px-3 text-center w-10">No</th>
                  <th className="py-3 px-4">Nama Santri</th>
                  <th className="py-3 px-3 text-center">Kelas</th>
                  <th className="py-3 px-3 text-center">Juz 30</th>
                  <th className="py-3 px-3 text-center">Juz 29</th>
                  <th className="py-3 px-3 text-center">Nilai</th>
                  <th className="py-3 px-3">Predikat</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {legerList.map((s, idx) => {
                  const rec = assessments[s.id];
                  const cfg = ROMBEL_CONFIG[s.kelas] || ROMBEL_CONFIG['VII A'];
                  const prog = analyzeSurahProgress(rec?.extra?.surahProgress || {}, cfg.targetCount);
                  return (
                    <tr key={s.id} className="hover:bg-[#F3F3EE]/60">
                      <td className="py-2.5 px-3 text-center text-zinc-400 font-semibold">{idx + 1}</td>
                      <td className="py-2.5 px-4 font-bold text-zinc-900">{s.nama}</td>
                      <td className="py-2.5 px-3 text-center font-semibold">{s.kelas}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-emerald-700">{prog.juz30DoneCount}/37</td>
                      <td className="py-2.5 px-3 text-center font-bold text-amber-700">{prog.juz29DoneCount}/11</td>
                      <td className="py-2.5 px-3 text-center font-extrabold text-sm">{rec ? Number(rec.final_score) : '-'}</td>
                      <td className="py-2.5 px-3">{rec ? rec.predikat : <span className="text-zinc-400 italic">Belum dinilai</span>}</td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          {rec && (
                            <button onClick={() => setPrintStudent(s)} className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700" title="Cetak A4">
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => {
                              loadStudent(s.id);
                              setSubTab('input');
                            }}
                            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                            title="Input / Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          {rec && (
                            <button onClick={() => onDeleteAssessment('tahfidz', s.id, s.nama)} className="p-1.5 rounded-lg bg-zinc-100 hover:bg-rose-50 text-zinc-500 hover:text-rose-600" title="Hapus">
                              <Eraser className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRINT MODAL RAPORT A4 TAHFIDZ (1 HALAMAN LENGKAP 48 SURAT) */}
      {printStudent && assessments[printStudent.id] && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs overflow-y-auto p-3 sm:p-5">
          <div className="max-w-[210mm] mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden my-2 print-sheet">
            <div className="bg-zinc-900 text-white px-5 py-3.5 flex items-center justify-between no-print">
              <span className="font-bold text-sm">Raport A4 Tahfidz — {printStudent.nama}</span>
              <div className="flex items-center gap-2">
                <button onClick={() => window.print()} className="px-4 py-1.5 rounded-full bg-amber-400 text-zinc-950 font-bold text-xs flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5" /> Cetak A4
                </button>
                <button onClick={() => setPrintStudent(null)} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {(() => {
              const rec = assessments[printStudent.id];
              const sc = rec.scores;
              const cfg = ROMBEL_CONFIG[printStudent.kelas] || ROMBEL_CONFIG['VII A'];
              const sp = rec.extra?.surahProgress || {};
              const prog = analyzeSurahProgress(sp, cfg.targetCount);
              const ev = calcTahfidz(sc, Number(settings.kkm) || 66);
              const leftList = ALL_SURAHS.slice(0, 24);
              const rightList = [
                ...ALL_SURAHS.slice(24, 37),
                { isHeader: true, title: 'JUZ 29 (11 SURAT: AL-MURSALAT - AL-MULK)' },
                ...ALL_SURAHS.slice(37, 48),
              ];
              return (
                <div className="p-5 text-slate-900 text-[9px] leading-tight">
                  <div className="flex items-center justify-between border-b-4 border-double border-emerald-900 pb-2 mb-2">
                    <MadrasahLogo className="w-12 h-12 shrink-0" idSuffix="print-tahfidz" />
                    <div className="text-center flex-1 px-2">
                      <p className="text-[9px] font-extrabold tracking-widest text-emerald-900 uppercase">YAYASAN DARUL IRFAN KOTA SERANG</p>
                      <h1 className="text-sm font-black text-emerald-950">MADRASAH TSANAWIYAH (MTs) DARUL IRFAN</h1>
                      <p className="text-[8px] text-slate-600">Laporan Capaian Hasil Belajar Tahfidz Al-Qur&apos;an (Juz 30 &amp; Juz 29) • T.A. 2026/2027</p>
                    </div>
                    <div className="text-right">
                      <span className="font-arabic text-base font-bold text-emerald-900 block leading-none">القرآن الكريم</span>
                      <span className="text-[7.5px] font-bold text-amber-700">Juz 30 &amp; 29</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-emerald-50/60 border border-emerald-200 rounded-lg px-2.5 py-1.5 mb-2 text-[8.5px]">
                    <div>Nama: <strong>{printStudent.nama}</strong> | NIS: {printStudent.nis || '-'}</div>
                    <div>Kelas: <strong>{printStudent.kelas}</strong> ({cfg.waliKelas}) | Target: {cfg.targetCount} Surat</div>
                  </div>

                  <table className="w-full border-collapse border border-slate-400 text-[8px] mb-2">
                    <thead>
                      <tr className="bg-emerald-900 text-white">
                        <th className="border border-slate-400 p-1 text-center w-6">No</th>
                        <th className="border border-slate-400 p-1 text-left">Aspek Penilaian Praktik Lisan</th>
                        <th className="border border-slate-400 p-1 text-center w-12">Maks</th>
                        <th className="border border-slate-400 p-1 text-center w-12">Nilai</th>
                      </tr>
                    </thead>
                    <tbody>
                      {TAHFIDZ_ASPECTS.map((asp, i) => (
                        <tr key={asp.key}>
                          <td className="border border-slate-400 px-1 py-0.5 text-center">{i + 1}</td>
                          <td className="border border-slate-400 px-1.5 py-0.5 font-semibold">{asp.label}</td>
                          <td className="border border-slate-400 px-1 py-0.5 text-center">{asp.max}</td>
                          <td className="border border-slate-400 px-1 py-0.5 text-center font-bold">{sc[asp.key]}</td>
                        </tr>
                      ))}
                      <tr className="bg-emerald-50 font-extrabold">
                        <td colSpan="2" className="border border-slate-400 px-2 py-1 text-right">NILAI AKHIR PRAKTIK LISAN (KKTP ≥ 66)</td>
                        <td className="border border-slate-400 px-1 py-1 text-center">100</td>
                        <td className="border border-slate-400 px-1 py-1 text-center text-emerald-900">{ev.finalScore} ({ev.predikat})</td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="flex justify-between items-center mb-1">
                    <p className="font-extrabold uppercase text-[8.5px]">Matriks 48 Surat (Juz 30 &amp; Juz 29)</p>
                    <p className="font-bold text-emerald-900 text-[8px]">Juz 30: {prog.juz30DoneCount}/37 | Juz 29: {prog.juz29DoneCount}/11 | Total: {prog.totalDone}/48</p>
                  </div>

                  <table className="w-full border-collapse border border-slate-400 text-[7.5px] mb-2">
                    <tbody>
                      {Array.from({ length: Math.max(leftList.length, rightList.length) }).map((_, i) => {
                        const L = leftList[i];
                        const R = rightList[i];
                        const renderSide = (it) => {
                          if (!it) return <td colSpan="4" className="border border-slate-400" />;
                          if (it.isHeader) {
                            return <td colSpan="4" className="border border-slate-400 bg-amber-800 text-white font-bold text-center py-0.5">{it.title}</td>;
                          }
                          const st = sp[String(it.no)] || '-';
                          return (
                            <>
                              <td className="border border-slate-400 px-1 text-center">{it.idx}</td>
                              <td className="border border-slate-400 px-1 font-semibold">{it.latin}</td>
                              <td className="border border-slate-400 px-1 text-right font-arabic text-[9px]">{it.arab}</td>
                              <td className="border border-slate-400 px-1 text-center font-bold">{st}</td>
                            </>
                          );
                        };
                        return (
                          <tr key={i}>
                            {renderSide(L)}
                            <td className="bg-slate-300 w-1" />
                            {renderSide(R)}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  <div className="border border-slate-400 rounded p-2 mb-3 text-[8px]">
                    <p className="font-bold">Deskripsi ({rec.extra?.kbc || 'Panca Cinta'}):</p>
                    <p className="italic">{rec.deskripsi}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-center text-[8px]">
                    <div><p>Mengetahui,<br />Orang Tua / Wali</p><div className="h-9" /><p>( .............................. )</p></div>
                    <div><p>Mengetahui,<br />Kepala MTs Darul Irfan</p><div className="h-9" /><p className="font-bold underline">Hj. Nunung Nurlaelah, S.Ag</p></div>
                    <div><p>Serang, Desember 2026<br />Guru Pembimbing Tahfidz</p><div className="h-9" /><p className="font-bold underline">{settings.guru || 'Ustadz Nurul Abror, S.Ag'}</p></div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

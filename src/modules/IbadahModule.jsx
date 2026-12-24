import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Save,
  Printer,
  Download,
  Play,
  Pause,
  RotateCcw,
  BookOpen,
  ChevronRight,
  ChevronDown,
  Search,
  Edit3,
  Eraser,
  X,
  Sparkles,
  CheckCircle2,
  XCircle,
  ClipboardCheck,
  Table2,
} from 'lucide-react';
import { ROMBEL_LIST } from '../data/students';
import {
  IBADAH_COMPONENTS,
  getIbadahCompLevel,
  calcIbadah,
  formatIndonesianDate,
  downloadCSV,
} from '../data/rubrics';
import MadrasahLogo from '../components/MadrasahLogo';

export default function IbadahModule({
  students,
  assessments,
  settings,
  onSaveAssessment,
  onDeleteAssessment,
  initialSelection,
  showToast,
}) {
  const [subTab, setSubTab] = useState('input');
  const [activeKelas, setActiveKelas] = useState(initialSelection?.kelas || 'IX A');
  const [selectedStudentId, setSelectedStudentId] = useState(initialSelection?.studentId || '');

  const [scoresArr, setScoresArr] = useState(new Array(9).fill(0));
  const [notesArr, setNotesArr] = useState(new Array(9).fill(''));
  const [tanggal, setTanggal] = useState(settings.tanggal || '2026-11-30');
  const [penguji, setPenguji] = useState(settings.guru || 'Hj. Iis Aisyaturrohimah, S.Ag');

  const [showGuide, setShowGuide] = useState(false);
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef(null);

  const [rekapKelas, setRekapKelas] = useState(initialSelection?.kelas || 'IX A');
  const [rekapStatus, setRekapStatus] = useState('ALL');
  const [rekapSearch, setRekapSearch] = useState('');
  const [printStudent, setPrintStudent] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => setTimerSec((t) => t + 1), 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => timerRef.current && clearInterval(timerRef.current);
  }, [timerRunning]);

  const classStudents = useMemo(
    () => students.filter((s) => s.kelas === activeKelas),
    [students, activeKelas]
  );

  useEffect(() => {
    if (initialSelection?.studentId) {
      loadStudent(initialSelection.studentId);
      if (initialSelection.kelas) {
        setActiveKelas(initialSelection.kelas);
        setRekapKelas(initialSelection.kelas);
      }
    } else if (!selectedStudentId && classStudents.length > 0) {
      loadStudent(classStudents[0].id);
    }
  }, [initialSelection, activeKelas]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  function loadStudent(sid) {
    setSelectedStudentId(sid);
    const st = students.find((x) => x.id === sid);
    if (st) setActiveKelas(st.kelas);
    const rec = assessments[sid];
    if (rec && rec.scores) {
      const arr = IBADAH_COMPONENTS.map((c) => Number(rec.scores[c.code.toLowerCase()]) || 0);
      setScoresArr(arr);
      setNotesArr(rec.extra?.notes || new Array(9).fill(''));
      setTanggal(rec.extra?.tanggal || settings.tanggal || '2026-11-30');
      setPenguji(rec.extra?.penguji || settings.guru || 'Hj. Iis Aisyaturrohimah, S.Ag');
    } else {
      setScoresArr(new Array(9).fill(0));
      setNotesArr(new Array(9).fill(''));
    }
  }

  function setCompScore(idx, raw) {
    const max = IBADAH_COMPONENTS[idx].max;
    let n = parseInt(raw, 10);
    if (isNaN(n) || n < 0) n = 0;
    if (n > max) n = max;
    setScoresArr((prev) => {
      const next = [...prev];
      next[idx] = n;
      return next;
    });
  }

  const liveEval = useMemo(
    () => calcIbadah(scoresArr, Number(settings.kkm) || 66),
    [scoresArr, settings.kkm]
  );

  const kbcSummary = useMemo(() => {
    const map = {};
    IBADAH_COMPONENTS.forEach((c, i) => {
      c.kbc.forEach((dim) => {
        if (!map[dim]) map[dim] = { earned: 0, max: 0 };
        map[dim].earned += scoresArr[i];
        map[dim].max += c.max;
      });
    });
    return Object.entries(map);
  }, [scoresArr]);

  async function handleSave(moveNext = false) {
    if (!selectedStudent) return;
    setSaving(true);
    const scoresObj = {};
    IBADAH_COMPONENTS.forEach((c, i) => {
      scoresObj[c.code.toLowerCase()] = scoresArr[i];
    });
    const ev = calcIbadah(scoresArr, Number(settings.kkm) || 66);

    await onSaveAssessment('ibadah', selectedStudent.id, {
      scores: scoresObj,
      extra: { notes: notesArr, tanggal, penguji },
      final_score: ev.finalScore,
      predikat: ev.predikat,
      is_tuntas: ev.isTuntas,
      deskripsi: ev.tindakLanjut,
    });
    setSaving(false);

    if (moveNext) {
      const idx = classStudents.findIndex((s) => s.id === selectedStudent.id);
      if (idx >= 0 && idx < classStudents.length - 1) {
        loadStudent(classStudents[idx + 1].id);
      } else {
        showToast('Sudah di siswa terakhir pada rombel ini.', 'info');
      }
    }
  }

  const rekapList = useMemo(() => {
    const q = rekapSearch.trim().toLowerCase();
    return students.filter((s) => {
      const rec = assessments[s.id];
      const matchClass = rekapKelas === 'ALL' || s.kelas === rekapKelas;
      const matchQ = !q || s.nama.toLowerCase().includes(q);
      let matchSt = true;
      if (rekapStatus === 'DINILAI') matchSt = Boolean(rec);
      else if (rekapStatus === 'BELUM') matchSt = !rec;
      else if (rekapStatus === 'TUNTAS') matchSt = Boolean(rec && rec.is_tuntas);
      else if (rekapStatus === 'REMEDIAL') matchSt = Boolean(rec && !rec.is_tuntas);
      return matchClass && matchQ && matchSt;
    });
  }, [students, assessments, rekapKelas, rekapStatus, rekapSearch]);

  function handleExportCSV() {
    const headers = [
      'No', 'NIS Lokal', 'Nama Peserta Didik', 'L/P', 'Kelas', 'Wali Kelas',
      'K1(8)', 'K2(14)', 'K3(10)', 'K4(10)', 'K5(18)', 'K6(14)', 'K7(12)', 'K8(8)', 'K9(6)',
      'Nilai Akhir', 'Predikat', 'Status',
    ];
    const rows = rekapList.map((s) => {
      const rec = assessments[s.id];
      const sc = rec?.scores;
      const kVals = sc ? IBADAH_COMPONENTS.map((c) => sc[c.code.toLowerCase()] ?? 0) : new Array(9).fill('');
      return [
        s.no_absen, `"${s.nis || ''}"`, `"${s.nama.replace(/"/g, '""')}"`, s.jk,
        `"${s.kelas}"`, `"${s.wali_kelas}"`, ...kVals,
        rec ? Number(rec.final_score) : '',
        rec ? `"${rec.predikat}"` : '"Belum Dinilai"',
        rec ? `"${rec.is_tuntas ? 'Tuntas' : 'Belum Tuntas'}"` : '"Belum Dinilai"',
      ];
    });
    downloadCSV(`Rekap_Praktik_Ibadah_MTs_Darul_Irfan_${rekapKelas.replace(/\s+/g, '_')}.csv`, headers, rows);
    showToast(`CSV Praktik Ibadah (${rekapList.length} siswa) berhasil diunduh.`);
  }

  const mm = String(Math.floor(timerSec / 60)).padStart(2, '0');
  const ss = String(timerSec % 60).padStart(2, '0');

  return (
    <div className="space-y-5">
      {/* Sub-navigation + Examiner Timer Bar */}
      <div className="bg-white rounded-[24px] p-4 shadow-soft border border-black/[0.04] space-y-3 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex bg-[#F3F3EE] p-1 rounded-full gap-1">
            <button
              onClick={() => setSubTab('input')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
                subTab === 'input' ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Input 9 Komponen
            </button>
            <button
              onClick={() => setSubTab('rekap')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
                subTab === 'rekap' ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              Rekap Kelas ({Object.keys(assessments).length}/{students.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 bg-[#F8F8F5] px-3 py-1.5 rounded-full border border-zinc-200">
              <span className={`font-mono text-sm font-extrabold ${timerSec >= 420 ? 'text-rose-600' : timerSec >= 300 ? 'text-amber-600' : 'text-zinc-900'}`}>
                {mm}:{ss}
              </span>
              <button
                onClick={() => setTimerRunning((r) => !r)}
                className="px-2.5 py-1 rounded-full bg-zinc-900 text-white text-[11px] font-bold flex items-center gap-1"
              >
                {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {timerRunning ? 'Jeda' : 'Mulai'}
              </button>
              <button
                onClick={() => { setTimerRunning(false); setTimerSec(0); }}
                className="p-1 rounded-full hover:bg-zinc-200 text-zinc-600"
                title="Reset Timer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              onClick={() => setShowGuide((g) => !g)}
              className="px-3.5 py-2 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Panduan &amp; 4 Soal Lisan
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showGuide ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {showGuide && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-zinc-100 text-xs">
            <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/70">
              <p className="font-extrabold text-amber-900 mb-2">4 Pertanyaan Lisan (Ajukan 2 Pertanyaan):</p>
              <ol className="list-decimal list-inside space-y-1 text-zinc-700">
                <li>Berapa rakaat sholat Subuh, dan pada waktu apa dilaksanakan?</li>
                <li>Pada bagian sholat mana doa qunut dibaca &amp; bagaimana sikap tangan?</li>
                <li>Sebutkan hukum doa qunut pada sholat Subuh &amp; arti singkatnya.</li>
                <li>Sebutkan tiga rukun sholat yang kamu lakukan tadi.</li>
              </ol>
            </div>
            <div className="bg-[#F2FAF5] p-4 rounded-2xl border border-emerald-200/70">
              <p className="font-extrabold text-emerald-900 mb-2">Alur &amp; Catatan Penguji:</p>
              <ul className="list-disc list-inside space-y-1 text-zinc-700">
                <li>Wudhu &amp; azan tidak diujikan; peragaan dari niat &amp; takbir hingga salam.</li>
                <li>Jangan menyela kecuali peserta didik berhenti &gt; 5 detik.</li>
                <li>Meninggalkan rukun / tuma&apos;ninah membatasi komponen maksimal Cukup.</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {subTab === 'input' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start no-print">
          {/* Left 8 cols */}
          <div className="lg:col-span-8 space-y-4">
            {/* Student Picker */}
            <div className="bg-white rounded-[24px] p-5 shadow-soft border border-black/[0.04] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-bold text-zinc-500 mb-1">Rombel</label>
                  <select
                    value={activeKelas}
                    onChange={(e) => {
                      const k = e.target.value;
                      setActiveKelas(k);
                      setRekapKelas(k);
                      const first = students.find((s) => s.kelas === k);
                      if (first) loadStudent(first.id);
                    }}
                    className="w-full px-3 py-2.5 text-xs font-bold rounded-xl bg-[#F8F8F5] border border-zinc-200 outline-none"
                  >
                    {ROMBEL_LIST.map((r) => <option key={r} value={r}>Kelas {r}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-8">
                  <label className="block text-[11px] font-bold text-zinc-500 mb-1">Peserta Didik</label>
                  <div className="flex gap-2">
                    <select
                      value={selectedStudentId}
                      onChange={(e) => loadStudent(e.target.value)}
                      className="flex-1 px-3 py-2.5 text-xs font-semibold rounded-xl bg-[#F8F8F5] border border-zinc-200 outline-none"
                    >
                      {classStudents.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.no_absen}. {s.nama} {assessments[s.id] ? `✓ [Nilai: ${Number(assessments[s.id].final_score)}]` : ''}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const idx = classStudents.findIndex((s) => s.id === selectedStudentId);
                        if (idx >= 0 && idx < classStudents.length - 1) loadStudent(classStudents[idx + 1].id);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#F3F3EE] hover:bg-zinc-900 hover:text-white text-xs font-bold flex items-center gap-1 shrink-0 transition"
                    >
                      Next <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-bold text-zinc-500 mb-1">Tanggal Ujian</label>
                  <input
                    type="date"
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl bg-[#F8F8F5] border border-zinc-200 outline-none"
                  />
                </div>
                <div className="sm:col-span-7">
                  <label className="block text-[11px] font-bold text-zinc-500 mb-1">Guru / Penguji</label>
                  <input
                    type="text"
                    value={penguji}
                    onChange={(e) => setPenguji(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl bg-[#F8F8F5] border border-zinc-200 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Quick Fill Bar */}
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-extrabold text-zinc-900">9 Komponen Praktik (Sholat Subuh &amp; Qunut)</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setScoresArr(IBADAH_COMPONENTS.map((c) => c.ranges.sb.min))}
                  className="px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Isi Standar SB (88)
                </button>
                <button
                  type="button"
                  onClick={() => setScoresArr(new Array(9).fill(0))}
                  className="px-3 py-1.5 rounded-full bg-white border border-zinc-200 text-zinc-600 text-xs font-bold"
                >
                  Nolkan
                </button>
              </div>
            </div>

            {/* 9 Component Cards */}
            <div className="space-y-3">
              {IBADAH_COMPONENTS.map((comp, idx) => {
                const sc = scoresArr[idx];
                const lvl = getIbadahCompLevel(comp, sc);
                return (
                  <div key={comp.id} className="bg-white rounded-[22px] p-4 shadow-soft border border-black/[0.04] space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <span className="w-7 h-7 rounded-xl bg-zinc-900 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                          {comp.id}
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-zinc-900">{comp.title}</h3>
                          <p className="text-[11px] text-zinc-500 mt-0.5">{comp.observed}</p>
                        </div>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${lvl.badgeClass}`}>
                        {lvl.label} ({sc}/{comp.max})
                      </span>
                    </div>

                    {comp.specialNote && (
                      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                        {comp.specialNote}
                      </div>
                    )}

                    <div className="grid grid-cols-4 gap-1.5 text-[11px]">
                      {[
                        { label: 'SB', val: comp.ranges.sb.max, range: comp.ranges.sb.label, cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
                        { label: 'Baik', val: comp.ranges.b.max, range: comp.ranges.b.label, cls: 'bg-sky-50 text-sky-800 border-sky-200' },
                        { label: 'Cukup', val: comp.ranges.c.max, range: comp.ranges.c.label, cls: 'bg-amber-50 text-amber-800 border-amber-200' },
                        { label: 'Kurang', val: comp.ranges.k.max, range: comp.ranges.k.label, cls: 'bg-rose-50 text-rose-800 border-rose-200' },
                      ].map((btn) => (
                        <button
                          key={btn.label}
                          type="button"
                          onClick={() => setCompScore(idx, btn.val)}
                          className={`py-1.5 rounded-xl border font-bold transition hover:opacity-80 ${btn.cls}`}
                        >
                          {btn.label} ({btn.range})
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                      <div className="sm:col-span-5 flex items-center gap-2.5">
                        <input
                          type="range"
                          min="0"
                          max={comp.max}
                          value={sc}
                          onChange={(e) => setCompScore(idx, e.target.value)}
                          className="w-full"
                        />
                        <input
                          type="number"
                          min="0"
                          max={comp.max}
                          value={sc}
                          onChange={(e) => setCompScore(idx, e.target.value)}
                          className="w-14 text-center py-1 rounded-xl border border-zinc-300 font-extrabold text-sm"
                        />
                      </div>
                      <div className="sm:col-span-7">
                        <input
                          type="text"
                          value={notesArr[idx] || ''}
                          onChange={(e) => {
                            const next = [...notesArr];
                            next[idx] = e.target.value;
                            setNotesArr(next);
                          }}
                          placeholder={`Catatan komponen ${comp.id} (opsional)...`}
                          className="w-full px-3 py-1.5 rounded-xl bg-[#F8F8F5] border border-zinc-200 text-xs outline-none"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Sticky Summary */}
          <div className="lg:col-span-4 lg:sticky lg:top-6">
            <div className="bg-white rounded-[26px] shadow-soft border border-black/[0.04] overflow-hidden">
              <div className="bg-zinc-900 text-white p-5">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold uppercase text-zinc-400">Nilai Akhir Ibadah</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-amber-300 text-[11px] font-bold">KKTP 66</span>
                </div>
                <p className="text-5xl font-extrabold mt-2">
                  {liveEval.finalScore}<span className="text-base font-normal text-zinc-400"> / 100</span>
                </p>
                <p className="text-xs text-zinc-300 mt-1 truncate">
                  {selectedStudent ? `${selectedStudent.nama} • ${selectedStudent.kelas}` : '-'}
                </p>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-2xl bg-[#F8F8F5]">
                    <p className="text-[10px] font-bold text-zinc-400 uppercase">Predikat</p>
                    <p className={`text-sm font-extrabold mt-0.5 ${liveEval.colorClass}`}>{liveEval.predikat}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F8F8F5]">
                    <p className="text-[10px] font-bold text-zinc-400 uppercase">Status</p>
                    <p className={`text-sm font-extrabold mt-0.5 flex items-center gap-1 ${liveEval.isTuntas ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {liveEval.isTuntas ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      {liveEval.statusLabel}
                    </p>
                  </div>
                </div>

                <div className={`p-3 rounded-2xl border text-xs ${liveEval.bgClass}`}>
                  <p className="font-bold mb-0.5">Tindak Lanjut:</p>
                  <p>{liveEval.tindakLanjut}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-zinc-100">
                  <p className="text-xs font-bold text-zinc-700">Capaian Dimensi Cinta (KBC)</p>
                  {kbcSummary.map(([dim, d]) => {
                    const pct = Math.round((d.earned / d.max) * 100);
                    return (
                      <div key={dim}>
                        <div className="flex justify-between text-[11px] text-zinc-600 mb-0.5">
                          <span>{dim}</span>
                          <span className="font-bold">{d.earned}/{d.max} ({pct}%)</span>
                        </div>
                        <div className="w-full h-1.5 bg-[#F3F3EE] rounded-full overflow-hidden">
                          <div className="h-full bg-[#5C8D73] rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave(false)}
                    className="w-full py-3 rounded-full bg-zinc-900 hover:bg-[#0369A1] text-white text-xs font-bold transition flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Menyimpan...' : 'Simpan Nilai ke Supabase'}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave(true)}
                    className="w-full py-2.5 rounded-full bg-[#F3F3EE] hover:bg-zinc-200 text-zinc-800 text-xs font-bold transition"
                  >
                    Simpan &amp; Lanjut Siswa Berikutnya →
                  </button>
                  {selectedStudent && assessments[selectedStudent.id] && (
                    <button
                      type="button"
                      onClick={() => setPrintStudent(selectedStudent)}
                      className="w-full py-2.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5" /> Pratinjau &amp; Cetak Raport A4
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* TAB REKAP IBADAH */
        <div className="bg-white rounded-[26px] shadow-soft border border-black/[0.04] overflow-hidden no-print">
          <div className="p-5 border-b border-zinc-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={rekapKelas}
                onChange={(e) => setRekapKelas(e.target.value)}
                className="px-3.5 py-2 rounded-full bg-[#F8F8F5] border border-zinc-200 text-xs font-bold outline-none"
              >
                <option value="ALL">Semua Kelas ({students.length})</option>
                {ROMBEL_LIST.map((r) => <option key={r} value={r}>Kelas {r}</option>)}
              </select>
              <select
                value={rekapStatus}
                onChange={(e) => setRekapStatus(e.target.value)}
                className="px-3.5 py-2 rounded-full bg-[#F8F8F5] border border-zinc-200 text-xs font-semibold outline-none"
              >
                <option value="ALL">Semua Status</option>
                <option value="DINILAI">Sudah Dinilai</option>
                <option value="BELUM">Belum Dinilai</option>
                <option value="TUNTAS">Tuntas (≥ 66)</option>
                <option value="REMEDIAL">Belum Tuntas</option>
              </select>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={rekapSearch}
                  onChange={(e) => setRekapSearch(e.target.value)}
                  placeholder="Cari nama..."
                  className="pl-8 pr-3 py-2 rounded-full bg-[#F8F8F5] border border-zinc-200 text-xs outline-none"
                />
              </div>
            </div>
            <button
              onClick={handleExportCSV}
              className="px-4 py-2 rounded-full bg-zinc-900 hover:bg-[#0369A1] text-white text-xs font-bold transition flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>

          <div className="overflow-x-auto max-h-[640px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-[#F8F8F5] text-[11px] uppercase text-zinc-500 font-bold border-b border-zinc-200">
                <tr>
                  <th className="py-3 px-3 text-center w-10">No</th>
                  <th className="py-3 px-4">Nama Peserta Didik</th>
                  <th className="py-3 px-3 text-center">Kelas</th>
                  <th className="py-3 px-2 text-center">K1–K4</th>
                  <th className="py-3 px-2 text-center">Qunut (K5)</th>
                  <th className="py-3 px-2 text-center">K6–K9</th>
                  <th className="py-3 px-3 text-center">Nilai</th>
                  <th className="py-3 px-3">Predikat</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {rekapList.map((s) => {
                  const rec = assessments[s.id];
                  const sc = rec?.scores;
                  return (
                    <tr key={s.id} className="hover:bg-[#F3F3EE]/60">
                      <td className="py-2.5 px-3 text-center text-zinc-400 font-semibold">{s.no_absen}</td>
                      <td className="py-2.5 px-4 font-bold text-zinc-900">{s.nama}</td>
                      <td className="py-2.5 px-3 text-center font-semibold">{s.kelas}</td>
                      <td className="py-2.5 px-2 text-center">{sc ? `${sc.k1}/${sc.k2}/${sc.k3}/${sc.k4}` : '-'}</td>
                      <td className="py-2.5 px-2 text-center font-bold">{sc ? sc.k5 : '-'}</td>
                      <td className="py-2.5 px-2 text-center">{sc ? `${sc.k6}/${sc.k7}/${sc.k8}/${sc.k9}` : '-'}</td>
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
                            <button onClick={() => onDeleteAssessment('ibadah', s.id, s.nama)} className="p-1.5 rounded-lg bg-zinc-100 hover:bg-rose-50 text-zinc-500 hover:text-rose-600" title="Hapus">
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

      {/* PRINT MODAL RAPORT A4 IBADAH */}
      {printStudent && assessments[printStudent.id] && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs overflow-y-auto p-4 sm:p-6">
          <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden my-4 print-sheet">
            <div className="bg-zinc-900 text-white px-6 py-4 flex items-center justify-between no-print">
              <span className="font-bold text-sm">Raport A4 Praktik Ibadah — {printStudent.nama}</span>
              <div className="flex items-center gap-2">
                <button onClick={() => window.print()} className="px-4 py-2 rounded-full bg-amber-400 text-zinc-950 font-bold text-xs flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5" /> Cetak A4
                </button>
                <button onClick={() => setPrintStudent(null)} className="p-2 rounded-full bg-white/10 hover:bg-white/20">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {(() => {
              const rec = assessments[printStudent.id];
              const arr = IBADAH_COMPONENTS.map((c) => Number(rec.scores[c.code.toLowerCase()]) || 0);
              const notes = rec.extra?.notes || [];
              const ev = calcIbadah(arr, Number(settings.kkm) || 66);
              return (
                <div className="p-7 text-slate-900 text-xs">
                  <div className="border-b-4 border-double border-slate-900 pb-3 mb-4 flex items-center justify-between gap-4">
                    <MadrasahLogo className="w-16 h-16 shrink-0" idSuffix="print-ibadah" />
                    <div className="text-center flex-1">
                      <p className="text-[11px] font-bold uppercase text-slate-600">YAYASAN PENDIDIKAN ISLAM DARUL IRFAN</p>
                      <h1 className="text-xl font-extrabold uppercase text-slate-900">MADRASAH TSANAWIYAH (MTs) DARUL IRFAN</h1>
                      <p className="text-xs text-slate-600">KOTA SERANG — PROVINSI BANTEN • Fikih Fase D</p>
                    </div>
                    <div className="text-right font-arabic text-base font-bold text-emerald-900">الفقه</div>
                  </div>

                  <h2 className="text-center text-sm font-extrabold uppercase underline underline-offset-4 mb-4">
                    LAPORAN HASIL UJIAN PRAKTIK IBADAH (SHOLAT SUBUH &amp; DOA QUNUT)
                  </h2>

                  <div className="grid grid-cols-2 gap-x-8 gap-y-1 bg-slate-50 p-3 rounded-xl border border-slate-300 mb-4">
                    <div>Nama: <strong>{printStudent.nama}</strong></div>
                    <div>Tanggal: <strong>{formatIndonesianDate(rec.extra?.tanggal || settings.tanggal)}</strong></div>
                    <div>Kelas: <strong>{printStudent.kelas}</strong> ({printStudent.jk})</div>
                    <div>Wali Kelas: <strong>{printStudent.wali_kelas}</strong></div>
                  </div>

                  <table className="w-full border-collapse border border-slate-800 text-[11px] mb-4">
                    <thead>
                      <tr className="bg-emerald-900 text-white">
                        <th className="border border-slate-800 px-2 py-1.5 text-center w-8">No</th>
                        <th className="border border-slate-800 px-2 py-1.5 text-left">Komponen Praktik</th>
                        <th className="border border-slate-800 px-2 py-1.5 text-center w-12">Maks</th>
                        <th className="border border-slate-800 px-2 py-1.5 text-center w-12">Skor</th>
                        <th className="border border-slate-800 px-2 py-1.5 text-center w-20">Capaian</th>
                        <th className="border border-slate-800 px-2 py-1.5 text-left">Catatan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {IBADAH_COMPONENTS.map((c, i) => (
                        <tr key={c.id}>
                          <td className="border border-slate-800 px-2 py-1 text-center">{c.id}</td>
                          <td className="border border-slate-800 px-2 py-1 font-semibold">{c.title}</td>
                          <td className="border border-slate-800 px-2 py-1 text-center">{c.max}</td>
                          <td className="border border-slate-800 px-2 py-1 text-center font-bold">{arr[i]}</td>
                          <td className="border border-slate-800 px-2 py-1 text-center">{getIbadahCompLevel(c, arr[i]).label}</td>
                          <td className="border border-slate-800 px-2 py-1">{notes[i] || '-'}</td>
                        </tr>
                      ))}
                      <tr className="bg-slate-100 font-bold">
                        <td colSpan="2" className="border border-slate-800 px-2 py-1.5 text-right uppercase">Nilai Akhir Praktik Ibadah</td>
                        <td className="border border-slate-800 px-2 py-1.5 text-center">100</td>
                        <td className="border border-slate-800 px-2 py-1.5 text-center text-sm text-emerald-900">{ev.finalScore}</td>
                        <td colSpan="2" className="border border-slate-800 px-2 py-1.5">{ev.predikat} — {ev.statusLabel.toUpperCase()}</td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="border border-slate-800 rounded-lg p-3 mb-5">
                    <p className="font-bold">Tindak Lanjut (KKTP = 66):</p>
                    <p>{ev.tindakLanjut}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div><p className="mb-14">Mengetahui,<br />Kepala MTs Darul Irfan</p><p className="font-bold underline">Hj. Nunung Nurlaelah, S.Ag</p><p className="text-[10px]">NIP. 197601102005012005</p></div>
                    <div><p className="mb-14">Wali Kelas {printStudent.kelas},</p><p className="font-bold underline">{printStudent.wali_kelas}</p></div>
                    <div><p className="mb-14">Serang, {formatIndonesianDate(rec.extra?.tanggal || settings.tanggal)}<br />Guru Penguji</p><p className="font-bold underline">{rec.extra?.penguji || penguji}</p></div>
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

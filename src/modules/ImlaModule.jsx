import React, { useState, useMemo, useEffect } from 'react';
import {
  Save,
  Printer,
  Download,
  RotateCcw,
  BookOpen,
  ClipboardCheck,
  Search,
  Edit3,
  Eraser,
  X,
  PlusCircle,
} from 'lucide-react';
import { ROMBEL_LIST } from '../data/students';
import {
  calcImla,
  generateImlaDesc,
  IMLA_KISI,
  formatIndonesianDate,
  downloadCSV,
} from '../data/rubrics';
import MadrasahLogo from '../components/MadrasahLogo';

export default function ImlaModule({
  students,
  assessments,
  settings,
  onSaveSettings,
  onSaveAssessment,
  onDeleteAssessment,
  initialSelection,
  showToast,
}) {
  const [subTab, setSubTab] = useState('penilaian');
  const [activeKelas, setActiveKelas] = useState(initialSelection?.kelas || 'IX A');
  const [selectedStudentId, setSelectedStudentId] = useState(initialSelection?.studentId || '');
  const [a1, setA1] = useState('');
  const [a2, setA2] = useState('');
  const [a3, setA3] = useState('');
  const [a4, setA4] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [manualDesc, setManualDesc] = useState(false);

  const [filterKelas, setFilterKelas] = useState(initialSelection?.kelas || 'IX A');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [printStudent, setPrintStudent] = useState(null);
  const [saving, setSaving] = useState(false);

  const [localSet, setLocalSet] = useState(settings);
  useEffect(() => setLocalSet(settings), [settings]);

  useEffect(() => {
    if (initialSelection?.studentId) {
      loadStudentIntoForm(initialSelection.studentId);
      if (initialSelection.kelas) {
        setActiveKelas(initialSelection.kelas);
        setFilterKelas(initialSelection.kelas);
      }
    }
  }, [initialSelection]);

  const classStudents = useMemo(
    () => students.filter((s) => s.kelas === activeKelas),
    [students, activeKelas]
  );

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  function loadStudentIntoForm(sid) {
    setSelectedStudentId(sid);
    const st = students.find((x) => x.id === sid);
    if (st) setActiveKelas(st.kelas);
    const rec = assessments[sid];
    if (rec && rec.scores) {
      setA1(rec.scores.a1 ?? '');
      setA2(rec.scores.a2 ?? '');
      setA3(rec.scores.a3 ?? '');
      setA4(rec.scores.a4 ?? '');
      setDeskripsi(rec.deskripsi || '');
      setManualDesc(Boolean(rec.deskripsi));
    } else {
      setA1('');
      setA2('');
      setA3('');
      setA4('');
      setDeskripsi('');
      setManualDesc(false);
    }
  }

  const clamp = (v) => {
    const n = parseFloat(v);
    if (isNaN(n)) return 0;
    return Math.max(0, Math.min(100, n));
  };

  const hasAnyScore = a1 !== '' || a2 !== '' || a3 !== '' || a4 !== '';
  const liveRes = useMemo(
    () => calcImla(clamp(a1), clamp(a2), clamp(a3), clamp(a4), Number(localSet.kkm) || 75),
    [a1, a2, a3, a4, localSet.kkm]
  );

  useEffect(() => {
    if (!manualDesc && hasAnyScore && selectedStudent) {
      setDeskripsi(
        generateImlaDesc(
          selectedStudent.nama,
          clamp(a1),
          clamp(a2),
          clamp(a3),
          clamp(a4),
          Number(localSet.kkm) || 75
        )
      );
    }
  }, [a1, a2, a3, a4, selectedStudent, manualDesc, hasAnyScore, localSet.kkm]);

  async function saveCurrent(moveNext = false) {
    if (!selectedStudent) {
      showToast('Pilih siswa terlebih dahulu.', 'error');
      return;
    }
    setSaving(true);
    const n1 = clamp(a1);
    const n2 = clamp(a2);
    const n3 = clamp(a3);
    const n4 = clamp(a4);
    const res = calcImla(n1, n2, n3, n4, Number(localSet.kkm) || 75);
    const descFinal =
      deskripsi.trim() ||
      generateImlaDesc(selectedStudent.nama, n1, n2, n3, n4, Number(localSet.kkm) || 75);

    await onSaveAssessment('imla', selectedStudent.id, {
      scores: { a1: n1, a2: n2, a3: n3, a4: n4 },
      extra: {},
      final_score: res.finalScore,
      predikat: res.fullPredikat,
      is_tuntas: res.isTuntas,
      deskripsi: descFinal,
    });
    setSaving(false);

    if (moveNext) {
      const idx = classStudents.findIndex((s) => s.id === selectedStudent.id);
      if (idx >= 0 && idx < classStudents.length - 1) {
        loadStudentIntoForm(classStudents[idx + 1].id);
      } else {
        showToast('Sudah di siswa terakhir pada rombel ini.', 'info');
      }
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await saveCurrent(false);
  }

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const rec = assessments[s.id];
      const matchClass = filterKelas === 'ALL' || s.kelas === filterKelas;
      const matchSearch =
        !q || s.nama.toLowerCase().includes(q) || (s.nis && s.nis.toLowerCase().includes(q));
      let matchStatus = true;
      if (filterStatus === 'SCORED') matchStatus = Boolean(rec);
      else if (filterStatus === 'UNSCORED') matchStatus = !rec;
      else if (['A', 'B', 'C', 'D'].includes(filterStatus)) {
        if (!rec) return false;
        const r = calcImla(rec.scores.a1, rec.scores.a2, rec.scores.a3, rec.scores.a4, Number(localSet.kkm) || 75);
        matchStatus = r.grade === filterStatus;
      }
      return matchClass && matchSearch && matchStatus;
    });
  }, [students, assessments, filterKelas, filterStatus, search, localSet.kkm]);

  const stats = useMemo(() => {
    const scope = filterKelas === 'ALL' ? students : students.filter((s) => s.kelas === filterKelas);
    const scored = scope.filter((s) => assessments[s.id]);
    if (scored.length === 0) return { scored: 0, total: scope.length, avg: 0, max: 0, min: 0, tuntas: 0 };
    const vals = scored.map((s) => Number(assessments[s.id].final_score) || 0);
    return {
      scored: scored.length,
      total: scope.length,
      avg: vals.reduce((a, b) => a + b, 0) / vals.length,
      max: Math.max(...vals),
      min: Math.min(...vals),
      tuntas: scored.filter((s) => assessments[s.id].is_tuntas).length,
    };
  }, [students, assessments, filterKelas]);

  function handleExportCSV() {
    const target = filterKelas === 'ALL' ? students : students.filter((s) => s.kelas === filterKelas);
    const headers = [
      'No', 'NIS Lokal', 'Nama Siswa', 'Kelas', 'L/P',
      'Kaidah Imla (50%)', 'Husnul Khat (25%)', 'Kelengkapan (15%)', 'Tanda Baca (10%)',
      'Nilai Akhir', 'Predikat', 'Status', 'Deskripsi',
    ];
    const rows = target.map((s, idx) => {
      const rec = assessments[s.id];
      const sc = rec?.scores;
      return [
        idx + 1,
        `"${s.nis || ''}"`,
        `"${s.nama.replace(/"/g, '""')}"`,
        `"${s.kelas}"`,
        `"${s.jk}"`,
        sc ? sc.a1 : '',
        sc ? sc.a2 : '',
        sc ? sc.a3 : '',
        sc ? sc.a4 : '',
        rec ? Number(rec.final_score).toFixed(2) : '',
        rec ? `"${rec.predikat}"` : '""',
        rec ? `"${rec.is_tuntas ? 'TUNTAS' : 'BELUM TUNTAS'}"` : '"BELUM DINILAI"',
        `"${(rec?.deskripsi || '').replace(/"/g, '""')}"`,
      ];
    });
    downloadCSV(`Rekap_Imla_MTs_Darul_Irfan_${filterKelas.replace(/\s+/g, '_')}.csv`, headers, rows);
    showToast(`CSV Imla' (${target.length} siswa) berhasil diunduh.`);
  }

  return (
    <div className="space-y-5">
      {/* Sub-navigation Pill + Settings Bar */}
      <div className="bg-white rounded-[24px] p-4 sm:p-5 shadow-soft border border-black/[0.04] space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex bg-[#F3F3EE] p-1 rounded-full gap-1">
            <button
              onClick={() => setSubTab('penilaian')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
                subTab === 'penilaian' ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Input &amp; Rekap Nilai
            </button>
            <button
              onClick={() => setSubTab('kisi')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
                subTab === 'kisi' ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Kisi-Kisi &amp; Prosedur
            </button>
          </div>
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            Auto-Sync Supabase E-Rapot
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-zinc-500 mb-1">Tahun Pelajaran</label>
            <input
              type="text"
              value={localSet.tahun}
              onChange={(e) => setLocalSet({ ...localSet, tahun: e.target.value })}
              onBlur={() => onSaveSettings('imla', localSet)}
              className="w-full px-3 py-2 text-xs font-semibold rounded-xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white focus:border-zinc-900 outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-zinc-500 mb-1">Semester</label>
            <select
              value={localSet.semester}
              onChange={(e) => {
                const next = { ...localSet, semester: e.target.value };
                setLocalSet(next);
                onSaveSettings('imla', next);
              }}
              className="w-full px-3 py-2 text-xs font-semibold rounded-xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white outline-none"
            >
              <option value="Ganjil (I)">Ganjil (I)</option>
              <option value="Genap (II)">Genap (II)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-zinc-500 mb-1">KKM Madrasah</label>
            <input
              type="number"
              min="0"
              max="100"
              value={localSet.kkm}
              onChange={(e) => setLocalSet({ ...localSet, kkm: Number(e.target.value) || 75 })}
              onBlur={() => onSaveSettings('imla', localSet)}
              className="w-full px-3 py-2 text-xs font-semibold rounded-xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-zinc-500 mb-1">Tanggal Ujian</label>
            <input
              type="date"
              value={localSet.tanggal}
              onChange={(e) => {
                const next = { ...localSet, tanggal: e.target.value };
                setLocalSet(next);
                onSaveSettings('imla', next);
              }}
              className="w-full px-3 py-2 text-xs font-semibold rounded-xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white outline-none"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-[11px] font-bold text-zinc-500 mb-1">Guru Penguji Imla&apos;</label>
            <input
              type="text"
              value={localSet.guru}
              onChange={(e) => setLocalSet({ ...localSet, guru: e.target.value })}
              onBlur={() => onSaveSettings('imla', localSet)}
              className="w-full px-3 py-2 text-xs font-semibold rounded-xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white outline-none"
            />
          </div>
        </div>
      </div>

      {subTab === 'penilaian' ? (
        <>
          {/* Mini Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 no-print">
            <div className="bg-white rounded-[22px] p-4 shadow-soft border border-black/[0.04]">
              <p className="text-[11px] font-semibold text-zinc-500">Progres ({filterKelas === 'ALL' ? 'Semua' : filterKelas})</p>
              <p className="text-2xl font-extrabold text-zinc-900 mt-1">{stats.scored} / {stats.total}</p>
            </div>
            <div className="bg-white rounded-[22px] p-4 shadow-soft border border-black/[0.04]">
              <p className="text-[11px] font-semibold text-zinc-500">Rata-Rata Nilai</p>
              <p className="text-2xl font-extrabold text-zinc-900 mt-1">{stats.avg.toFixed(1)}</p>
            </div>
            <div className="bg-white rounded-[22px] p-4 shadow-soft border border-black/[0.04]">
              <p className="text-[11px] font-semibold text-zinc-500">Tertinggi / Terendah</p>
              <p className="text-2xl font-extrabold text-zinc-900 mt-1">{stats.max.toFixed(0)} / {stats.min.toFixed(0)}</p>
            </div>
            <div className="bg-gradient-to-br from-[#5C8D73] to-[#3B6B52] text-white rounded-[22px] p-4 shadow-soft">
              <p className="text-[11px] font-semibold text-emerald-100">Tuntas KKM (≥ {localSet.kkm})</p>
              <p className="text-2xl font-extrabold mt-1">{stats.tuntas} <span className="text-xs font-medium text-emerald-100">Siswa</span></p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start no-print">
            {/* Left Form */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-5 bg-white rounded-[26px] p-5 shadow-soft border border-black/[0.04] space-y-4"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <h2 className="text-base font-extrabold text-zinc-900">Input / Edit Nilai Imla&apos;</h2>
                {selectedStudent && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStudentId('');
                      setA1(''); setA2(''); setA3(''); setA4(''); setDeskripsi(''); setManualDesc(false);
                    }}
                    className="text-xs font-semibold text-zinc-500 hover:text-zinc-900"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-500 mb-1">Kelas</label>
                  <select
                    value={activeKelas}
                    onChange={(e) => {
                      setActiveKelas(e.target.value);
                      setFilterKelas(e.target.value);
                      setSelectedStudentId('');
                    }}
                    className="w-full px-3 py-2 text-xs font-bold rounded-xl bg-[#F8F8F5] border border-zinc-200 outline-none"
                  >
                    {ROMBEL_LIST.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-zinc-500 mb-1">Pilih Siswa</label>
                  <select
                    value={selectedStudentId}
                    onChange={(e) => loadStudentIntoForm(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl bg-[#F8F8F5] border border-zinc-200 outline-none"
                  >
                    <option value="">-- Pilih Siswa Kelas {activeKelas} --</option>
                    {classStudents.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.no_absen}. {s.nama} {assessments[s.id] ? `✓ (${Number(assessments[s.id].final_score).toFixed(0)})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 4 Rubrik */}
              <div className="space-y-2.5">
                {[
                  { label: "1. Ketepatan Kaidah Imla' (Shihhatul Kitabah)", bobot: '50%', desc: "Huruf sambung, Alif Lam, Ta' Marbuthah/Maftuhah, Hamzah, Mad & Tanwin", val: a1, set: setA1 },
                  { label: '2. Kerapian & Keterbacaan (Husnul Khat)', bobot: '25%', desc: 'Proporsi huruf sesuai garis buku dan kaidah dasar Khat Naskhi', val: a2, set: setA2 },
                  { label: '3. Kelengkapan Teks (Itmamun Nash)', bobot: '15%', desc: 'Tidak ada kata, huruf, atau kalimat yang terlewat saat didiktekan', val: a3, set: setA3 },
                  { label: '4. Ketepatan Tanda Baca (At-Tarqim)', bobot: '10%', desc: 'Tanda titik (.), koma (،), tanda tanya (؟), dan tanda seru (!)', val: a4, set: setA4 },
                ].map((item, idx) => (
                  <div key={idx} className="bg-[#F8F8F5] p-3 rounded-2xl border border-black/[0.04]">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-zinc-800">{item.label}</span>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Bobot {item.bobot}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 mb-2">{item.desc}</p>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      required
                      value={item.val}
                      onChange={(e) => item.set(e.target.value)}
                      placeholder="0 - 100"
                      className="w-full px-3 py-2 text-sm font-bold rounded-xl bg-white border border-zinc-200 focus:border-zinc-900 outline-none"
                    />
                  </div>
                ))}
              </div>

              {/* Live Box */}
              <div className="bg-zinc-900 text-white p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-zinc-400">Nilai Akhir Otomatis</p>
                  <p className="text-3xl font-extrabold text-amber-300">
                    {hasAnyScore ? liveRes.finalScore.toFixed(2) : '0.00'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-bold">
                    {hasAnyScore ? liveRes.fullPredikat : '-'}
                  </span>
                  <p className="text-[11px] text-zinc-300 mt-1">
                    {hasAnyScore ? `${liveRes.statusText} (KKM ${localSet.kkm})` : 'Status: -'}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[11px] font-bold text-zinc-600">Deskripsi Capaian</label>
                  <button
                    type="button"
                    onClick={() => {
                      setManualDesc(false);
                      if (selectedStudent && hasAnyScore) {
                        setDeskripsi(generateImlaDesc(selectedStudent.nama, clamp(a1), clamp(a2), clamp(a3), clamp(a4), Number(localSet.kkm) || 75));
                      }
                    }}
                    className="text-[11px] font-bold text-[#3B6B52] hover:underline"
                  >
                    Reset Otomatis
                  </button>
                </div>
                <textarea
                  rows="3"
                  value={deskripsi}
                  onChange={(e) => {
                    setDeskripsi(e.target.value);
                    setManualDesc(true);
                  }}
                  placeholder="Deskripsi otomatis muncul saat nilai diisi..."
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 px-4 rounded-full bg-zinc-900 hover:bg-[#2D6A4F] text-white text-xs font-bold shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Menyimpan...' : 'Simpan Nilai'}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveCurrent(true)}
                  className="py-3 px-4 rounded-full bg-[#2D6A4F] hover:bg-[#1f4e39] text-white text-xs font-bold shadow-sm transition flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  Simpan &amp; Lanjut →
                </button>
              </div>
            </form>

            {/* Right Table */}
            <div className="lg:col-span-7 bg-white rounded-[26px] shadow-soft border border-black/[0.04] overflow-hidden">
              <div className="p-5 border-b border-zinc-100 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-zinc-900">Daftar Siswa &amp; Rekap Imla&apos;</h2>
                    <p className="text-xs text-zinc-500">Klik baris siswa untuk input/edit nilai atau cetak raport A4.</p>
                  </div>
                  <button
                    onClick={handleExportCSV}
                    className="px-3.5 py-2 rounded-full bg-[#F3F3EE] hover:bg-zinc-900 hover:text-white text-zinc-700 text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Cari nama / NIS..."
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-full bg-[#F8F8F5] border border-zinc-200 outline-none"
                    />
                  </div>
                  <select
                    value={filterKelas}
                    onChange={(e) => setFilterKelas(e.target.value)}
                    className="px-3 py-2 text-xs font-bold rounded-full bg-[#F8F8F5] border border-zinc-200 outline-none"
                  >
                    <option value="ALL">Semua Kelas ({students.length})</option>
                    {ROMBEL_LIST.map((r) => (
                      <option key={r} value={r}>Kelas {r}</option>
                    ))}
                  </select>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-2 text-xs font-semibold rounded-full bg-[#F8F8F5] border border-zinc-200 outline-none"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value="SCORED">Sudah Dinilai</option>
                    <option value="UNSCORED">Belum Dinilai</option>
                    <option value="A">Predikat A</option>
                    <option value="B">Predikat B</option>
                    <option value="C">Predikat C</option>
                    <option value="D">Predikat D</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto max-h-[620px] overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-[#F8F8F5] text-[11px] uppercase text-zinc-500 font-bold border-b border-zinc-200">
                    <tr>
                      <th className="py-3 px-4 w-10">No</th>
                      <th className="py-3 px-4">Nama Siswa</th>
                      <th className="py-3 px-3 text-center">Rincian (50/25/15/10)</th>
                      <th className="py-3 px-3 text-center">Nilai</th>
                      <th className="py-3 px-3 text-center">Predikat</th>
                      <th className="py-3 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredStudents.map((s, idx) => {
                      const rec = assessments[s.id];
                      const res = rec
                        ? calcImla(rec.scores.a1, rec.scores.a2, rec.scores.a3, rec.scores.a4, Number(localSet.kkm) || 75)
                        : null;
                      return (
                        <tr
                          key={s.id}
                          onClick={() => loadStudentIntoForm(s.id)}
                          className={`hover:bg-[#F3F3EE]/60 cursor-pointer transition ${
                            selectedStudentId === s.id ? 'bg-emerald-50/70' : ''
                          }`}
                        >
                          <td className="py-3 px-4 text-zinc-400 font-semibold">{idx + 1}</td>
                          <td className="py-3 px-4">
                            <p className="font-bold text-zinc-900">{s.nama}</p>
                            <p className="text-[11px] text-zinc-500">{s.kelas} • ({s.jk})</p>
                          </td>
                          <td className="py-3 px-3 text-center">
                            {rec ? (
                              <span className="inline-block px-2 py-0.5 rounded-lg bg-[#F3F3EE] font-mono text-[11px]">
                                {rec.scores.a1} | {rec.scores.a2} | {rec.scores.a3} | {rec.scores.a4}
                              </span>
                            ) : (
                              <span className="text-zinc-400 italic">Belum dinilai</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center font-extrabold text-sm">
                            {rec ? Number(rec.final_score).toFixed(1) : '-'}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {res ? (
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold border ${res.badgeClass}`}>
                                {res.fullPredikat}
                              </span>
                            ) : (
                              <span className="text-[11px] text-zinc-400">-</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                            {rec ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  onClick={() => setPrintStudent(s)}
                                  className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700"
                                  title="Cetak Raport A4"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => loadStudentIntoForm(s.id)}
                                  className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                                  title="Edit"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => onDeleteAssessment('imla', s.id, s.nama)}
                                  className="p-1.5 rounded-lg bg-zinc-100 hover:bg-rose-50 text-zinc-500 hover:text-rose-600"
                                  title="Hapus Nilai"
                                >
                                  <Eraser className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => loadStudentIntoForm(s.id)}
                                className="px-2.5 py-1 rounded-full bg-[#F3F3EE] hover:bg-zinc-900 hover:text-white text-zinc-700 text-[11px] font-bold inline-flex items-center gap-1"
                              >
                                <PlusCircle className="w-3 h-3" /> Input
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* TAB KISI-KISI IMLA */
        <div className="bg-white rounded-[26px] p-6 shadow-soft border border-black/[0.04] space-y-5 no-print">
          <div>
            <h2 className="text-lg font-extrabold text-zinc-900">Kisi-Kisi Ujian Praktik Mata Pelajaran Imla&apos;</h2>
            <p className="text-xs text-zinc-500">MTs Darul Irfan — Acuan Indikator Penilaian Penguji (Alokasi: 60 Menit)</p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-zinc-200">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#F8F8F5] text-zinc-700 font-bold border-b border-zinc-200">
                <tr>
                  <th className="py-3 px-3 text-center w-10">No</th>
                  <th className="py-3 px-4">Materi Pokok</th>
                  <th className="py-3 px-4">Indikator Pencapaian Kompetensi</th>
                  <th className="py-3 px-4">Bentuk Praktik</th>
                  <th className="py-3 px-4">Bagian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {IMLA_KISI.map((row) => (
                  <tr key={row.no}>
                    <td className="py-3 px-3 text-center font-bold">{row.no}</td>
                    <td className="py-3 px-4 font-bold text-zinc-900">{row.materi}</td>
                    <td className="py-3 px-4 text-zinc-600">{row.indikator}</td>
                    <td className="py-3 px-4 text-zinc-600">{row.praktik}</td>
                    <td className="py-3 px-4 font-semibold">{row.bagian}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRINT MODAL RAPORT A4 IMLA */}
      {printStudent && assessments[printStudent.id] && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs overflow-y-auto p-4 sm:p-6">
          <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden my-4 print-sheet">
            <div className="bg-zinc-900 text-white px-6 py-4 flex items-center justify-between no-print">
              <span className="font-bold text-sm">Pratinjau Raport Praktik Imla&apos; — {printStudent.nama}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Cetak / PDF
                </button>
                <button
                  onClick={() => setPrintStudent(null)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {(() => {
              const rec = assessments[printStudent.id];
              const sc = rec.scores;
              const res = calcImla(sc.a1, sc.a2, sc.a3, sc.a4, Number(localSet.kkm) || 75);
              return (
                <div className="p-8 sm:p-10 text-slate-900 text-xs bg-white">
                  {/* Kop Madrasah */}
                  <div className="border-b-[3px] border-double border-[#0B4F32] pb-4 mb-6 flex items-center justify-between gap-4">
                    <MadrasahLogo className="w-[68px] h-[68px] shrink-0" idSuffix="print-imla" />
                    <div className="text-center flex-1">
                      <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#0B4F32]">
                        Yayasan Pendidikan Islam Darul Irfan
                      </p>
                      <h1 className="text-[19px] font-extrabold tracking-tight uppercase text-slate-900 mt-0.5 leading-snug">
                        Madrasah Tsanawiyah Darul Irfan
                      </h1>
                      <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                        Kota Serang, Provinsi Banten • Evaluasi Ujian Praktik Mata Pelajaran Imla&apos;
                      </p>
                    </div>
                    <div className="w-[60px] h-[60px] rounded-2xl bg-[#F2FAF5] border-2 border-[#0B4F32]/80 flex items-center justify-center shrink-0">
                      <span className="font-arabic text-2xl font-bold text-[#0B4F32] leading-none">إملاء</span>
                    </div>
                  </div>

                  {/* Judul Dokumen */}
                  <div className="text-center mb-5">
                    <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                      Laporan Hasil Ujian Praktik Imla&apos;
                    </h2>
                    <div className="w-24 h-[2px] bg-[#0B4F32] mx-auto mt-1.5 rounded-full" />
                  </div>

                  {/* Identitas Siswa — Rata Titik Dua */}
                  <div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-6 bg-[#F8FAF9] px-5 py-4 rounded-2xl border border-slate-200/90">
                    <div className="grid grid-cols-[92px_10px_1fr] items-baseline">
                      <span className="text-slate-500">Nama Siswa</span>
                      <span className="text-slate-400">:</span>
                      <span className="font-bold text-slate-900">{printStudent.nama}</span>
                    </div>
                    <div className="grid grid-cols-[100px_10px_1fr] items-baseline">
                      <span className="text-slate-500">Tahun Pelajaran</span>
                      <span className="text-slate-400">:</span>
                      <span className="font-bold text-slate-900">{localSet.tahun}</span>
                    </div>
                    <div className="grid grid-cols-[92px_10px_1fr] items-baseline">
                      <span className="text-slate-500">NIS Lokal</span>
                      <span className="text-slate-400">:</span>
                      <span className="font-semibold text-slate-800">{printStudent.nis || '-'}</span>
                    </div>
                    <div className="grid grid-cols-[100px_10px_1fr] items-baseline">
                      <span className="text-slate-500">Semester</span>
                      <span className="text-slate-400">:</span>
                      <span className="font-semibold text-slate-800">{localSet.semester}</span>
                    </div>
                    <div className="grid grid-cols-[92px_10px_1fr] items-baseline">
                      <span className="text-slate-500">Kelas / Rombel</span>
                      <span className="text-slate-400">:</span>
                      <span className="font-bold text-slate-900">{printStudent.kelas}</span>
                    </div>
                    <div className="grid grid-cols-[100px_10px_1fr] items-baseline">
                      <span className="text-slate-500">Tanggal Ujian</span>
                      <span className="text-slate-400">:</span>
                      <span className="font-semibold text-slate-800">{formatIndonesianDate(localSet.tanggal)}</span>
                    </div>
                  </div>

                  {/* Tabel Aspek Penilaian */}
                  <div className="rounded-xl overflow-hidden border border-slate-300 mb-6">
                    <table className="w-full border-collapse tabular-nums">
                      <thead>
                        <tr className="bg-[#0B4F32] text-white">
                          <th className="py-2.5 px-2 text-center w-10 font-bold border-r border-emerald-800/60">No</th>
                          <th className="py-2.5 px-3.5 text-left font-bold border-r border-emerald-800/60">Aspek Penilaian</th>
                          <th className="py-2.5 px-2 text-center w-16 font-bold border-r border-emerald-800/60">Bobot</th>
                          <th className="py-2.5 px-2 text-center w-20 font-bold border-r border-emerald-800/60">Skor</th>
                          <th className="py-2.5 px-2.5 text-center w-24 font-bold">Nilai Akhir</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {[
                          ["Ketepatan Kaidah Imla' (Shihhatul Kitabah)", '50%', sc.a1, sc.a1 * 0.5],
                          ['Kerapian & Keterbacaan (Husnul Khat)', '25%', sc.a2, sc.a2 * 0.25],
                          ['Kelengkapan Teks (Itmamun Nash)', '15%', sc.a3, sc.a3 * 0.15],
                          ['Ketepatan Tanda Baca (At-Tarqim)', '10%', sc.a4, sc.a4 * 0.1],
                        ].map(([name, bobot, score, weighted], i) => (
                          <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}>
                            <td className="py-2.5 px-2 text-center text-slate-500 font-semibold border-r border-slate-200">{i + 1}</td>
                            <td className="py-2.5 px-3.5 font-semibold text-slate-800 border-r border-slate-200">{name}</td>
                            <td className="py-2.5 px-2 text-center text-slate-600 border-r border-slate-200">{bobot}</td>
                            <td className="py-2.5 px-2 text-center font-bold text-slate-800 border-r border-slate-200">{score}</td>
                            <td className="py-2.5 px-2.5 text-center font-bold text-slate-900">{weighted.toFixed(2)}</td>
                          </tr>
                        ))}
                        <tr className="bg-[#EDF7F1] border-t-2 border-[#0B4F32]/30">
                          <td colSpan="2" className="py-3 px-3.5 text-right font-extrabold uppercase tracking-wide text-[#0B4F32] border-r border-emerald-200/80">
                            Nilai Akhir Ujian Praktik
                          </td>
                          <td className="py-3 px-2 text-center font-bold text-slate-700 border-r border-emerald-200/80">100%</td>
                          <td className="py-3 px-2 text-center text-slate-400 border-r border-emerald-200/80">—</td>
                          <td className="py-3 px-2.5 text-center text-base font-extrabold text-[#0B4F32]">
                            {res.finalScore.toFixed(2)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* 3 Kartu Ringkasan */}
                  <div className="grid grid-cols-3 gap-3.5 mb-6 text-center">
                    <div className="rounded-xl border border-slate-200 bg-[#F8FAF9] py-3 px-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">KKM Madrasah</p>
                      <p className="font-extrabold text-base text-slate-900 mt-0.5 tabular-nums">{localSet.kkm}</p>
                    </div>
                    <div className="rounded-xl border border-emerald-200/80 bg-[#F2FAF5] py-3 px-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700/80">Predikat</p>
                      <p className="font-extrabold text-base text-[#0B4F32] mt-0.5">{res.fullPredikat}</p>
                    </div>
                    <div
                      className={`rounded-xl border py-3 px-3 ${
                        res.isTuntas
                          ? 'border-emerald-200 bg-emerald-50/80'
                          : 'border-rose-200 bg-rose-50/70'
                      }`}
                    >
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Status Ketuntasan</p>
                      <p
                        className={`font-extrabold text-base mt-0.5 ${
                          res.isTuntas ? 'text-emerald-800' : 'text-rose-700'
                        }`}
                      >
                        {res.statusText}
                      </p>
                    </div>
                  </div>

                  {/* Deskripsi Capaian */}
                  <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#0B4F32] bg-[#FAFDFB] px-4 py-3.5 mb-8">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#0B4F32] mb-1.5">
                      Deskripsi Capaian Kompetensi
                    </p>
                    <p className="text-xs text-slate-700 leading-relaxed text-justify">
                      {rec.deskripsi}
                    </p>
                  </div>

                  {/* Blok Tanda Tangan */}
                  <div className="grid grid-cols-3 gap-6 text-center text-xs pt-2">
                    <div className="flex flex-col justify-between">
                      <div>
                        <p className="text-slate-500">Mengetahui,</p>
                        <p className="font-semibold text-slate-800">Orang Tua / Wali Siswa</p>
                      </div>
                      <div className="mt-16">
                        <p className="font-bold text-slate-800 underline underline-offset-4">
                          ( .................................... )
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between">
                      <div>
                        <p className="text-slate-500">Mengetahui,</p>
                        <p className="font-semibold text-slate-800">Kepala MTs Darul Irfan</p>
                      </div>
                      <div className="mt-16">
                        <p className="font-bold text-slate-900 underline underline-offset-4">
                          Hj. Nunung Nurlaelah, S.Ag
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">NIP. 197601102005012005</p>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between">
                      <div>
                        <p className="text-slate-500">Serang, {formatIndonesianDate(localSet.tanggal)}</p>
                        <p className="font-semibold text-slate-800">Guru Penguji Imla&apos;</p>
                      </div>
                      <div className="mt-16">
                        <p className="font-bold text-slate-900 underline underline-offset-4">
                          {localSet.guru || '( .................................... )'}
                        </p>
                      </div>
                    </div>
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

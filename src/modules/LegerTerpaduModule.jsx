import React, { useState, useMemo, useEffect } from 'react';
import {
  Printer,
  Download,
  Search,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  X,
  Layers,
} from 'lucide-react';
import { ROMBEL_LIST } from '../data/students';
import { downloadCSV, formatIndonesianDate } from '../data/rubrics';
import MadrasahLogo from '../components/MadrasahLogo';

const MAPEL_META = [
  { key: 'imla', label: "Praktik Imla'", short: "Imla'", kkm: 75 },
  { key: 'tahfidz', label: "Tahfidz Al-Qur'an (Juz 30 & 29)", short: 'Tahfidz', kkm: 66 },
  { key: 'ibadah', label: 'Praktik Ibadah (Fikih)', short: 'Ibadah', kkm: 66 },
  { key: 'hadis', label: 'Hadis Arbain (Nyoret & Artikan)', short: 'Hadis', kkm: 75 },
];

function CombinedRaportSheet({ student, assessmentsByModule, settingsByModule, tanggalCetak, kepalaMadrasah }) {
  const rows = MAPEL_META.map((m) => {
    const rec = assessmentsByModule[m.key]?.[student.id];
    const kkm = Number(settingsByModule[m.key]?.kkm) || m.kkm;
    return { ...m, kkm, rec };
  });

  const scored = rows.filter((r) => r.rec);
  const avg =
    scored.length > 0
      ? scored.reduce((s, r) => s + (Number(r.rec.final_score) || 0), 0) / scored.length
      : 0;
  const allTuntas = scored.length === 4 && scored.every((r) => r.rec.is_tuntas);

  return (
    <div className="bg-white text-zinc-900 p-8 border border-zinc-200 rounded-2xl print:border-0 print:rounded-none print:p-0 print-break-after">
      {/* Kop Madrasah */}
      <div className="flex items-center gap-4 pb-3 border-b-[3px] border-double border-zinc-900">
        <div className="w-16 h-16 shrink-0">
          <MadrasahLogo className="w-full h-full" idSuffix={`combined-${student.id}`} />
        </div>
        <div className="flex-1 text-center">
          <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-600">
            Yayasan Pendidikan Islam Darul Irfan
          </p>
          <h2 className="text-lg font-extrabold tracking-tight uppercase">
            MTs Darul Irfan Kota Serang
          </h2>
          <p className="text-[11px] text-zinc-600">
            Laporan Hasil Ujian Praktik Terpadu (Imla&apos;, Tahfidz, Ibadah &amp; Hadis Arbain)
          </p>
        </div>
        <div className="w-16 shrink-0 text-right">
          <span className="inline-block px-2 py-1 rounded border border-zinc-800 text-[10px] font-bold">
            T.A. 2026/2027
          </span>
        </div>
      </div>

      {/* Identitas Santri */}
      <div className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-xs mt-4 pb-3 border-b border-zinc-200">
        <div className="flex justify-between">
          <span className="text-zinc-500">Nama Peserta Didik</span>
          <span className="font-bold text-zinc-900">{student.nama}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">Kelas / Rombel</span>
          <span className="font-bold text-zinc-900">{student.kelas}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">NIS Lokal</span>
          <span className="font-semibold text-zinc-800">{student.nis || '-'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">Wali Kelas</span>
          <span className="font-semibold text-zinc-800">{student.wali_kelas || '-'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">Semester</span>
          <span className="font-semibold text-zinc-800">
            {settingsByModule.imla?.semester || 'Ganjil'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">Jenis Kelamin</span>
          <span className="font-semibold text-zinc-800">
            {student.jk === 'L' ? 'Laki-laki' : student.jk === 'P' ? 'Perempuan' : '-'}
          </span>
        </div>
      </div>

      {/* Tabel 4 Mapel */}
      <div className="mt-4">
        <table className="w-full text-left border-collapse text-xs border border-zinc-800">
          <thead className="bg-zinc-100">
            <tr>
              <th className="border border-zinc-800 py-2 px-2.5 text-center w-8">No</th>
              <th className="border border-zinc-800 py-2 px-3">Mata Pelajaran Praktik</th>
              <th className="border border-zinc-800 py-2 px-2 text-center w-14">KKM</th>
              <th className="border border-zinc-800 py-2 px-2 text-center w-16">Nilai</th>
              <th className="border border-zinc-800 py-2 px-2.5 text-center w-28">Predikat</th>
              <th className="border border-zinc-800 py-2 px-3">Deskripsi Capaian</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={r.key}>
                <td className="border border-zinc-800 py-2.5 px-2 text-center font-semibold">
                  {idx + 1}
                </td>
                <td className="border border-zinc-800 py-2.5 px-3 font-bold">{r.label}</td>
                <td className="border border-zinc-800 py-2.5 px-2 text-center">{r.kkm}</td>
                <td className="border border-zinc-800 py-2.5 px-2 text-center font-extrabold text-sm">
                  {r.rec ? Number(r.rec.final_score).toFixed(1) : '-'}
                </td>
                <td className="border border-zinc-800 py-2.5 px-2 text-center text-[11px] font-semibold">
                  {r.rec ? r.rec.predikat : 'Belum Dinilai'}
                </td>
                <td className="border border-zinc-800 py-2.5 px-3 text-[11px] leading-snug text-zinc-700">
                  {r.rec?.deskripsi || 'Belum ada catatan penilaian.'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Ringkasan */}
      <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-xl border border-zinc-300 bg-zinc-50">
          <p className="text-[10px] uppercase font-bold text-zinc-500">Mapel Selesai</p>
          <p className="text-base font-extrabold mt-0.5">{scored.length} / 4 Mapel</p>
        </div>
        <div className="p-3 rounded-xl border border-zinc-300 bg-zinc-50">
          <p className="text-[10px] uppercase font-bold text-zinc-500">Rata-Rata Praktik</p>
          <p className="text-base font-extrabold mt-0.5">{avg.toFixed(2)}</p>
        </div>
        <div className="p-3 rounded-xl border border-zinc-300 bg-zinc-50">
          <p className="text-[10px] uppercase font-bold text-zinc-500">Status Keseluruhan</p>
          <p className="text-sm font-extrabold mt-1">
            {scored.length === 0
              ? 'Belum Dinilai'
              : allTuntas
              ? 'TUNTAS SEMUA'
              : `${scored.filter((r) => r.rec.is_tuntas).length} Tuntas`}
          </p>
        </div>
      </div>

      {/* Tanda Tangan */}
      <div className="mt-8 grid grid-cols-3 gap-6 text-xs text-center">
        <div>
          <p className="text-zinc-600">Mengetahui,</p>
          <p className="font-bold">Orang Tua / Wali</p>
          <div className="h-16" />
          <p className="font-semibold underline">( ................................... )</p>
        </div>
        <div>
          <p className="text-zinc-600">&nbsp;</p>
          <p className="font-bold">Kepala Madrasah</p>
          <div className="h-16" />
          <p className="font-bold underline">{kepalaMadrasah}</p>
        </div>
        <div>
          <p className="text-zinc-600">Serang, {formatIndonesianDate(tanggalCetak)}</p>
          <p className="font-bold">Wali Kelas {student.kelas}</p>
          <div className="h-16" />
          <p className="font-bold underline">{student.wali_kelas || '..............................'}</p>
        </div>
      </div>
    </div>
  );
}

export default function LegerTerpaduModule({
  students,
  assessmentsByModule,
  settingsByModule,
  initialKelas,
  onJumpToStudent,
  showToast,
}) {
  const [filterKelas, setFilterKelas] = useState(initialKelas || 'VII A');
  const [search, setSearch] = useState('');
  const [tanggalCetak, setTanggalCetak] = useState(
    settingsByModule.imla?.tanggal || '2026-12-20'
  );
  const [kepalaMadrasah, setKepalaMadrasah] = useState('Kepala MTs Darul Irfan');
  const [printMode, setPrintMode] = useState(null); // null | { type: 'single', student } | { type: 'batch', students }

  useEffect(() => {
    if (initialKelas) {
      setFilterKelas(initialKelas);
    }
  }, [initialKelas]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchClass = filterKelas === 'ALL' || s.kelas === filterKelas;
      const matchSearch =
        !q ||
        s.nama.toLowerCase().includes(q) ||
        (s.nis && s.nis.toLowerCase().includes(q));
      return matchClass && matchSearch;
    });
  }, [students, filterKelas, search]);

  const summary = useMemo(() => {
    let complete4 = 0;
    let totalScores = 0;
    let countScores = 0;
    filteredStudents.forEach((s) => {
      let done = 0;
      MAPEL_META.forEach((m) => {
        const rec = assessmentsByModule[m.key]?.[s.id];
        if (rec) {
          done += 1;
          totalScores += Number(rec.final_score) || 0;
          countScores += 1;
        }
      });
      if (done === 4) complete4 += 1;
    });
    return {
      total: filteredStudents.length,
      complete4,
      avg: countScores > 0 ? totalScores / countScores : 0,
    };
  }, [filteredStudents, assessmentsByModule]);

  function handleExportCombinedCSV() {
    const headers = [
      'No',
      'NIS Lokal',
      'Nama Santri',
      'Kelas',
      'L/P',
      'Wali Kelas',
      "Nilai Imla'",
      "Status Imla'",
      'Nilai Tahfidz',
      'Status Tahfidz',
      'Nilai Ibadah',
      'Status Ibadah',
      'Nilai Hadis',
      'Status Hadis',
      'Rata-Rata 4 Mapel',
      'Mapel Selesai',
    ];

    const rows = filteredStudents.map((s, idx) => {
      const rImla = assessmentsByModule.imla?.[s.id];
      const rTahfidz = assessmentsByModule.tahfidz?.[s.id];
      const rIbadah = assessmentsByModule.ibadah?.[s.id];
      const rHadis = assessmentsByModule.hadis?.[s.id];
      const recs = [rImla, rTahfidz, rIbadah, rHadis].filter(Boolean);
      const avg =
        recs.length > 0
          ? (recs.reduce((sum, r) => sum + (Number(r.final_score) || 0), 0) / recs.length).toFixed(2)
          : '';

      return [
        idx + 1,
        `"${s.nis || ''}"`,
        `"${s.nama.replace(/"/g, '""')}"`,
        `"${s.kelas}"`,
        `"${s.jk || ''}"`,
        `"${(s.wali_kelas || '').replace(/"/g, '""')}"`,
        rImla ? Number(rImla.final_score).toFixed(1) : '',
        rImla ? (rImla.is_tuntas ? 'TUNTAS' : 'BELUM') : '-',
        rTahfidz ? Number(rTahfidz.final_score).toFixed(1) : '',
        rTahfidz ? (rTahfidz.is_tuntas ? 'TUNTAS' : 'BELUM') : '-',
        rIbadah ? Number(rIbadah.final_score).toFixed(1) : '',
        rIbadah ? (rIbadah.is_tuntas ? 'TUNTAS' : 'BELUM') : '-',
        rHadis ? Number(rHadis.final_score).toFixed(1) : '',
        rHadis ? (rHadis.is_tuntas ? 'TUNTAS' : 'BELUM') : '-',
        avg,
        `${recs.length}/4`,
      ];
    });

    downloadCSV(
      `Leger_Gabungan_4Mapel_MTs_Darul_Irfan_${filterKelas.replace(/\s+/g, '_')}.csv`,
      headers,
      rows
    );
    showToast(`Leger Gabungan (${filteredStudents.length} santri) berhasil diunduh.`);
  }

  function handleBatchPrint() {
    if (filteredStudents.length === 0) {
      showToast('Tidak ada data santri untuk dicetak.', 'error');
      return;
    }
    setPrintMode({ type: 'batch', students: filteredStudents });
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-[24px] p-5 shadow-soft border border-black/[0.04] space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="px-4 py-2.5 rounded-full bg-[#F3F3EE] text-xs font-bold text-zinc-800 border border-transparent focus:border-[#5C8D73] focus:bg-white focus:outline-none"
            >
              <option value="ALL">Semua Kelas ({students.length})</option>
              {ROMBEL_LIST.map((r) => (
                <option key={r} value={r}>
                  Kelas {r}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari santri di leger..."
                className="pl-9 pr-4 py-2.5 rounded-full bg-[#F3F3EE] text-xs font-medium text-zinc-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5C8D73]/40 w-52 sm:w-64"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportCombinedCSV}
              className="px-4 py-2.5 rounded-full bg-[#E3F3E9] hover:bg-[#d2ebd9] text-[#1D4E38] text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Ekspor Leger CSV
            </button>
            <button
              onClick={handleBatchPrint}
              className="px-4 py-2.5 rounded-full bg-zinc-900 hover:bg-[#2D5A43] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition"
            >
              <Layers className="w-3.5 h-3.5" />
              Cetak Massal ({filteredStudents.length} Santri)
            </button>
          </div>
        </div>

        {/* Print Metadata + Mini KPI */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-zinc-100">
          <div className="px-3.5 py-2.5 rounded-2xl bg-[#F8F8F5]">
            <p className="text-[10px] font-bold uppercase text-zinc-400">Santri Ditampilkan</p>
            <p className="text-lg font-extrabold text-zinc-900">{summary.total} Santri</p>
          </div>
          <div className="px-3.5 py-2.5 rounded-2xl bg-[#F8F8F5]">
            <p className="text-[10px] font-bold uppercase text-zinc-400">Lengkap 4 Mapel</p>
            <p className="text-lg font-extrabold text-emerald-700">
              {summary.complete4} / {summary.total}
            </p>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">
              Tanggal Cetak Raport
            </label>
            <input
              type="date"
              value={tanggalCetak}
              onChange={(e) => setTanggalCetak(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8F8F5] text-xs font-semibold border border-zinc-200 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">
              Nama Kepala Madrasah
            </label>
            <input
              type="text"
              value={kepalaMadrasah}
              onChange={(e) => setKepalaMadrasah(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8F8F5] text-xs font-semibold border border-zinc-200 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Leger Table */}
      <div className="bg-white rounded-[26px] shadow-soft border border-black/[0.04] overflow-hidden no-print">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#F8F8F5] text-zinc-600 font-bold border-b border-zinc-200">
              <tr>
                <th className="py-3.5 px-3 text-center w-10">No</th>
                <th className="py-3.5 px-4">Nama Santri</th>
                <th className="py-3.5 px-3 text-center">Kelas</th>
                <th className="py-3.5 px-3 text-center">Imla&apos;</th>
                <th className="py-3.5 px-3 text-center">Tahfidz</th>
                <th className="py-3.5 px-3 text-center">Ibadah</th>
                <th className="py-3.5 px-3 text-center">Hadis</th>
                <th className="py-3.5 px-3 text-center">Rata-Rata</th>
                <th className="py-3.5 px-4 text-right">Cetak Raport</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredStudents.map((s, idx) => {
                const recs = MAPEL_META.map((m) => ({
                  key: m.key,
                  rec: assessmentsByModule[m.key]?.[s.id],
                }));
                const scored = recs.filter((x) => x.rec);
                const avg =
                  scored.length > 0
                    ? scored.reduce((sum, x) => sum + (Number(x.rec.final_score) || 0), 0) /
                      scored.length
                    : null;

                return (
                  <tr key={s.id} className="hover:bg-[#FAFBF8] transition">
                    <td className="py-3 px-3 text-center text-zinc-400 font-semibold">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-zinc-900">{s.nama}</p>
                      <p className="text-[11px] text-zinc-400">
                        {s.nis ? `NIS ${s.nis} • ` : ''}Wali: {s.wali_kelas || '-'}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="px-2.5 py-1 rounded-full bg-[#F3F3EE] text-zinc-700 font-bold text-[11px]">
                        {s.kelas}
                      </span>
                    </td>
                    {recs.map(({ key, rec }) => (
                      <td key={key} className="py-3 px-2 text-center">
                        <button
                          onClick={() => onJumpToStudent(key, s.id, s.kelas)}
                          title="Klik untuk input/edit nilai mapel ini"
                          className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold transition ${
                            rec
                              ? rec.is_tuntas
                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'bg-zinc-100 text-zinc-400 hover:bg-zinc-900 hover:text-white'
                          }`}
                        >
                          {rec ? Number(rec.final_score).toFixed(0) : '+'}
                        </button>
                      </td>
                    ))}
                    <td className="py-3 px-3 text-center">
                      {avg !== null ? (
                        <span className="inline-flex items-center gap-1 font-extrabold text-zinc-900">
                          {scored.length === 4 ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-amber-500" />
                          )}
                          {avg.toFixed(1)}
                        </span>
                      ) : (
                        <span className="text-zinc-300">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setPrintMode({ type: 'single', student: s })}
                        className="px-3 py-1.5 rounded-full bg-[#F3F3EE] hover:bg-zinc-900 hover:text-white text-zinc-800 text-[11px] font-bold inline-flex items-center gap-1.5 transition"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Raport 4 Mapel
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Print Preview Modal (Single or Batch) */}
      {printMode && (
        <div className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs overflow-y-auto p-4 sm:p-8 print:static print:bg-white print:p-0 print:overflow-visible">
          <div className="max-w-[840px] mx-auto space-y-4 print:max-w-none print:space-y-0">
            {/* Modal Action Bar */}
            <div className="bg-white rounded-2xl p-4 shadow-lg flex items-center justify-between gap-3 sticky top-0 z-20 no-print">
              <div>
                <h3 className="text-sm font-extrabold text-zinc-900">
                  {printMode.type === 'batch'
                    ? `Pratinjau Cetak Massal — ${printMode.students.length} Santri (${filterKelas})`
                    : `Pratinjau Raport Terpadu — ${printMode.student.nama}`}
                </h3>
                <p className="text-xs text-zinc-500">
                  Ukuran Kertas A4 • 1 halaman per santri (otomatis terpisah saat dicetak)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-full bg-zinc-900 hover:bg-[#2D5A43] text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak Sekarang
                </button>
                <button
                  onClick={() => setPrintMode(null)}
                  className="p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sheets */}
            {printMode.type === 'single' ? (
              <CombinedRaportSheet
                student={printMode.student}
                assessmentsByModule={assessmentsByModule}
                settingsByModule={settingsByModule}
                tanggalCetak={tanggalCetak}
                kepalaMadrasah={kepalaMadrasah}
              />
            ) : (
              printMode.students.map((st) => (
                <CombinedRaportSheet
                  key={st.id}
                  student={st}
                  assessmentsByModule={assessmentsByModule}
                  settingsByModule={settingsByModule}
                  tanggalCetak={tanggalCetak}
                  kepalaMadrasah={kepalaMadrasah}
                />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

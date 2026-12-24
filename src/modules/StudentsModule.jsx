import React, { useState, useMemo, useRef } from 'react';
import { UserPlus, Upload, Search, Edit3, Trash2, X, Save, Users, FileText } from 'lucide-react';
import { ROMBEL_LIST, ROMBEL_CONFIG } from '../data/students';

const EMPTY_FORM = {
  id: '',
  no_absen: 1,
  nama: '',
  jk: 'L',
  nis: '',
  kelas: 'VII A',
  wali_kelas: ROMBEL_CONFIG['VII A']?.wali || '',
};

export default function StudentsModule({
  students,
  onSaveStudent,
  onBulkSaveStudents,
  onDeleteStudent,
}) {
  const [filterKelas, setFilterKelas] = useState('ALL');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Bulk Add / CSV Import state
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkKelas, setBulkKelas] = useState('VII A');
  const [bulkWali, setBulkWali] = useState(ROMBEL_CONFIG['VII A']?.wali || '');
  const [bulkText, setBulkText] = useState('');
  const [bulkSaving, setBulkSaving] = useState(false);
  const fileInputRef = useRef(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchClass = filterKelas === 'ALL' || s.kelas === filterKelas;
      const matchSearch =
        !q ||
        s.nama.toLowerCase().includes(q) ||
        (s.nis && s.nis.toLowerCase().includes(q)) ||
        s.kelas.toLowerCase().includes(q);
      return matchClass && matchSearch;
    });
  }, [students, filterKelas, search]);

  function openAddModal() {
    const targetKelas = filterKelas === 'ALL' ? 'VII A' : filterKelas;
    const countInClass = students.filter((s) => s.kelas === targetKelas).length;
    setForm({
      id: `siswa_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      no_absen: countInClass + 1,
      nama: '',
      jk: 'L',
      nis: '',
      kelas: targetKelas,
      wali_kelas: ROMBEL_CONFIG[targetKelas]?.wali || '',
    });
    setIsEditing(false);
    setModalOpen(true);
  }

  function openBulkModal() {
    const targetKelas = filterKelas === 'ALL' ? 'VII A' : filterKelas;
    setBulkKelas(targetKelas);
    setBulkWali(ROMBEL_CONFIG[targetKelas]?.wali || '');
    setBulkText('');
    setBulkOpen(true);
  }

  function openEditModal(student) {
    setForm({
      id: student.id,
      no_absen: student.no_absen || 1,
      nama: student.nama || '',
      jk: student.jk || 'L',
      nis: student.nis || '',
      kelas: student.kelas || 'VII A',
      wali_kelas: student.wali_kelas || ROMBEL_CONFIG[student.kelas]?.wali || '',
    });
    setIsEditing(true);
    setModalOpen(true);
  }

  function handleKelasChange(newKelas) {
    setForm((prev) => ({
      ...prev,
      kelas: newKelas,
      wali_kelas: ROMBEL_CONFIG[newKelas]?.wali || prev.wali_kelas,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.nama.trim()) return;
    setSaving(true);
    const [tingkat = 'VII', rombel = 'A'] = form.kelas.split(' ');
    await onSaveStudent({
      id: form.id,
      no_absen: Number(form.no_absen) || 1,
      nama: form.nama.trim(),
      jk: form.jk,
      nis: form.nis.trim(),
      kelas: form.kelas,
      tingkat,
      rombel,
      wali_kelas: form.wali_kelas.trim(),
    });
    setSaving(false);
    setModalOpen(false);
  }

  function parseBulkLines(rawText, defaultKelas, defaultWali) {
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const existingCountByClass = {};
    students.forEach((s) => {
      existingCountByClass[s.kelas] = (existingCountByClass[s.kelas] || 0) + 1;
    });

    const parsed = [];
    const baseTs = Date.now();

    lines.forEach((line, idx) => {
      // Skip header row if CSV has "Nama" header
      if (idx === 0 && /^nama\b/i.test(line)) return;

      // Support comma, semicolon, or tab separated:
      // Format 1: Nama saja
      // Format 2: Nama, L/P, NIS
      // Format 3: Nama, L/P, NIS, Kelas
      const parts = line.split(/[,\t;]/).map((p) => p.replace(/^"|"$/g, '').trim());
      const nama = parts[0];
      if (!nama) return;

      let jk = 'L';
      let nis = '';
      let kelas = defaultKelas;

      if (parts[1]) {
        const p1 = parts[1].toUpperCase();
        if (p1 === 'L' || p1 === 'P' || p1.startsWith('LAKI') || p1.startsWith('PEREM')) {
          jk = p1.startsWith('P') ? 'P' : 'L';
          nis = parts[2] || '';
          if (parts[3] && ROMBEL_LIST.includes(parts[3].toUpperCase())) {
            kelas = parts[3].toUpperCase();
          }
        } else {
          // If second column is NIS instead of L/P
          nis = parts[1];
          if (parts[2] && /^[LP]/i.test(parts[2])) {
            jk = parts[2].toUpperCase().startsWith('P') ? 'P' : 'L';
          }
        }
      }

      existingCountByClass[kelas] = (existingCountByClass[kelas] || 0) + 1;
      const [tingkat = 'VII', rombel = 'A'] = kelas.split(' ');

      parsed.push({
        id: `siswa_${baseTs}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        no_absen: existingCountByClass[kelas],
        nama,
        jk,
        nis,
        kelas,
        tingkat,
        rombel,
        wali_kelas: ROMBEL_CONFIG[kelas]?.wali || defaultWali || '',
      });
    });

    return parsed;
  }

  const bulkPreview = useMemo(
    () => parseBulkLines(bulkText, bulkKelas, bulkWali),
    [bulkText, bulkKelas, bulkWali, students]
  );

  function handleCSVUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setBulkText(String(ev.target?.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  async function handleBulkSubmit(e) {
    e.preventDefault();
    if (bulkPreview.length === 0) return;
    setBulkSaving(true);
    await onBulkSaveStudents(bulkPreview);
    setBulkSaving(false);
    setBulkOpen(false);
  }

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="bg-white rounded-[24px] p-5 shadow-soft border border-black/[0.04] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={filterKelas}
            onChange={(e) => setFilterKelas(e.target.value)}
            className="px-4 py-2.5 rounded-full bg-[#F3F3EE] text-xs font-bold text-zinc-800 border border-transparent focus:border-[#5C8D73] focus:bg-white focus:outline-none"
          >
            <option value="ALL">Semua Kelas ({students.length})</option>
            {ROMBEL_LIST.map((r) => (
              <option key={r} value={r}>
                Kelas {r} ({students.filter((s) => s.kelas === r).length})
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama siswa atau NIS..."
              className="pl-9 pr-4 py-2.5 rounded-full bg-[#F3F3EE] text-xs font-medium text-zinc-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5C8D73]/40 w-56 sm:w-72"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={openBulkModal}
            className="px-4 py-2.5 rounded-full bg-[#E3F3E9] hover:bg-[#d2ebd9] text-[#1D4E38] text-xs font-bold inline-flex items-center gap-1.5 transition"
          >
            <Upload className="w-3.5 h-3.5" />
            Tambah Massal / Impor CSV
          </button>
          <button
            onClick={openAddModal}
            className="px-4 py-2.5 rounded-full bg-zinc-900 hover:bg-[#2D5A43] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Tambah Siswa Baru
          </button>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-[26px] shadow-soft border border-black/[0.04] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#5C8D73]" />
            <h2 className="text-sm font-extrabold text-zinc-900">
              Daftar Siswa ({filtered.length})
            </h2>
          </div>
          <span className="text-[11px] text-zinc-400">
            Data otomatis tersedia di seluruh 4 modul penilaian
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#F8F8F5] text-zinc-600 font-bold border-b border-zinc-200">
              <tr>
                <th className="py-3 px-3 text-center w-12">Absen</th>
                <th className="py-3 px-4">Nama Siswa</th>
                <th className="py-3 px-3">NIS Lokal</th>
                <th className="py-3 px-3 text-center">L/P</th>
                <th className="py-3 px-3 text-center">Kelas</th>
                <th className="py-3 px-4">Wali Kelas</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-[#FAFBF8] transition">
                  <td className="py-2.5 px-3 text-center font-semibold text-zinc-400">
                    {s.no_absen}
                  </td>
                  <td className="py-2.5 px-4 font-bold text-zinc-900">{s.nama}</td>
                  <td className="py-2.5 px-3 text-zinc-600 font-mono text-[11px]">
                    {s.nis || '-'}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        s.jk === 'L'
                          ? 'bg-sky-50 text-sky-700'
                          : 'bg-pink-50 text-pink-700'
                      }`}
                    >
                      {s.jk || '-'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="px-2.5 py-1 rounded-full bg-[#F3F3EE] text-zinc-700 font-bold text-[11px]">
                      {s.kelas}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-zinc-600">{s.wali_kelas || '-'}</td>
                  <td className="py-2.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => openEditModal(s)}
                        className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition"
                        title="Edit Data Siswa"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteStudent(s.id, s.nama)}
                        className="p-1.5 rounded-lg bg-zinc-100 hover:bg-rose-50 text-zinc-500 hover:text-rose-600 transition"
                        title="Hapus Siswa"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Single Student Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/45 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-[26px] p-6 shadow-2xl border border-black/[0.06]">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="text-base font-extrabold text-zinc-900">
                {isEditing ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-zinc-700 mb-1">Nama Lengkap Siswa</label>
                <input
                  type="text"
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="Contoh: Ahmad Fauzan"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5C8D73]/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Kelas / Rombel</label>
                  <select
                    value={form.kelas}
                    onChange={(e) => handleKelasChange(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white focus:outline-none"
                  >
                    {ROMBEL_LIST.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-zinc-700 mb-1">No. Absen</label>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={form.no_absen}
                    onChange={(e) => setForm({ ...form, no_absen: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">NIS Lokal</label>
                  <input
                    type="text"
                    value={form.nis}
                    onChange={(e) => setForm({ ...form, nis: e.target.value })}
                    placeholder="Opsional"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Jenis Kelamin</label>
                  <select
                    value={form.jk}
                    onChange={(e) => setForm({ ...form, jk: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white focus:outline-none"
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-zinc-700 mb-1">Wali Kelas</label>
                <input
                  type="text"
                  value={form.wali_kelas}
                  onChange={(e) => setForm({ ...form, wali_kelas: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-full bg-[#F3F3EE] text-zinc-700 font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-full bg-zinc-900 hover:bg-[#2D5A43] text-white font-bold inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Menyimpan...' : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Add / CSV Import Modal */}
      {bulkOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/45 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-white rounded-[26px] p-6 shadow-2xl border border-black/[0.06] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h3 className="text-base font-extrabold text-zinc-900">
                  Tambah Banyak Siswa Sekaligus / Impor CSV
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Tempel daftar nama dari Excel/WhatsApp (1 siswa per baris) atau unggah file CSV.
                </p>
              </div>
              <button
                onClick={() => setBulkOpen(false)}
                className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBulkSubmit} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Kelas Tujuan Default</label>
                  <select
                    value={bulkKelas}
                    onChange={(e) => {
                      const k = e.target.value;
                      setBulkKelas(k);
                      setBulkWali(ROMBEL_CONFIG[k]?.wali || '');
                    }}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white focus:outline-none"
                  >
                    {ROMBEL_LIST.map((r) => (
                      <option key={r} value={r}>
                        Kelas {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-zinc-700 mb-1">Unggah File CSV (Opsional)</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleCSVUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F3F3EE] hover:bg-zinc-200 text-zinc-800 font-bold inline-flex items-center justify-center gap-1.5 transition"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Pilih File .CSV / .TXT
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-zinc-700">Daftar Siswa (1 baris = 1 siswa)</label>
                  <span className="text-[11px] text-zinc-400">
                    Format: <code className="bg-zinc-100 px-1 rounded">Nama</code> atau{' '}
                    <code className="bg-zinc-100 px-1 rounded">Nama, L/P, NIS</code>
                  </span>
                </div>
                <textarea
                  rows="7"
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={`Contoh:\nAhmad Fauzan, L, 26001\nSiti Aisyah, P, 26002\nMuhammad Rizki`}
                  className="w-full px-3.5 py-3 rounded-2xl bg-[#F8F8F5] border border-zinc-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5C8D73]/40 font-mono text-xs"
                />
              </div>

              {bulkPreview.length > 0 && (
                <div className="p-3 rounded-2xl bg-[#F2FAF5] border border-emerald-200 text-emerald-900 flex items-center justify-between">
                  <span className="font-bold">
                    Siap ditambahkan: {bulkPreview.length} siswa ke Kelas {bulkKelas}
                  </span>
                  <span className="text-[11px] text-emerald-700">
                    No. absen otomatis berlanjut
                  </span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBulkOpen(false)}
                  className="px-4 py-2.5 rounded-full bg-[#F3F3EE] text-zinc-700 font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={bulkSaving || bulkPreview.length === 0}
                  className="px-5 py-2.5 rounded-full bg-zinc-900 hover:bg-[#2D5A43] disabled:opacity-50 text-white font-bold inline-flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {bulkSaving
                    ? 'Menyimpan...'
                    : `Simpan ${bulkPreview.length || ''} Siswa`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

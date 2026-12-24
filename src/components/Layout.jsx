import React, { useEffect, useRef, useMemo, useState } from 'react';
import {
  LayoutGrid,
  PenTool,
  BookOpen,
  Compass,
  ScrollText,
  FileSpreadsheet,
  Users,
  Search,
  RefreshCw,
  CloudCheck,
  CloudOff,
  Loader2,
  LogOut,
  X,
} from 'lucide-react';
import MadrasahLogo from './MadrasahLogo';

const NAV_ITEMS = [
  { id: 'home', label: 'Beranda Utama', icon: LayoutGrid },
  { id: 'imla', label: "Praktik Imla'", icon: PenTool },
  { id: 'tahfidz', label: 'Tahfidz Juz 30 & 29', icon: BookOpen },
  { id: 'ibadah', label: 'Praktik Ibadah', icon: Compass },
  { id: 'hadis', label: 'Hadis Arbain', icon: ScrollText },
  { id: 'leger', label: 'Leger & Cetak Terpadu', icon: FileSpreadsheet },
  { id: 'students', label: 'Data Master Santri', icon: Users },
];

export default function Layout({
  activeModule,
  onSelectModule,
  globalSearch,
  onGlobalSearchChange,
  students = [],
  assessmentsByModule = {},
  onJumpToStudent,
  syncStatus,
  onRefresh,
  isRefreshing,
  currentUser,
  onLogout,
  children,
}) {
  const searchInputRef = useRef(null);
  const [searchFocused, setSearchFocused] = useState(false);

  // Ctrl+K / Cmd+K global search shortcut
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setSearchFocused(false);
        searchInputRef.current?.blur();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const quickSearchMatches = useMemo(() => {
    const q = (globalSearch || '').trim().toLowerCase();
    if (!q) return [];
    return students
      .filter(
        (s) =>
          s.nama.toLowerCase().includes(q) ||
          s.kelas.toLowerCase().includes(q) ||
          (s.nis && s.nis.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [students, globalSearch]);

  const activeMeta = {
    home: {
      title: 'E-Rapot MTs Darul Irfan',
      subtitle: 'Sistem Penilaian Ujian Praktik • Tahun Ajaran 2026/2027',
    },
    imla: {
      title: "Ujian Praktik Imla'",
      subtitle: "Penilaian Dikte Bahasa Arab • 4 Aspek Rubrik (50/25/15/10%) • KKM 75",
    },
    tahfidz: {
      title: "Tahfidz Al-Qur'an (Juz 30 & 29)",
      subtitle: "Penilaian Tasmi' Tanpa Mushaf & Matriks 48 Surat • Kurikulum Berbasis Cinta (KBC)",
    },
    ibadah: {
      title: 'Ujian Praktik Ibadah (Fikih)',
      subtitle: 'Sholat Subuh & Doa Qunut • 9 Komponen Praktik (Skor Maks. 100) • KKTP 66',
    },
    hadis: {
      title: 'Ujian Praktik Hadis Arbain',
      subtitle: 'Nyoret (50%) & Mengartikan (50%) • Hadis Arbain an-Nawawi Bab 1 s.d. Bab 7',
    },
    leger: {
      title: 'Leger Gabungan & Cetak Massal',
      subtitle: 'Rekapitulasi 4 Mapel Praktik, Ekspor CSV Gabungan, dan Cetak Raport Terpadu 1 Kelas',
    },
    students: {
      title: 'Data Master Siswa',
      subtitle: 'Tambah, impor massal, edit, atau hapus data siswa — otomatis tersimpan di seluruh modul',
    },
  }[activeModule];

  const syncBadge =
    syncStatus === 'connected'
      ? {
          text: 'Data tersinkronisasi',
        }
      : syncStatus === 'syncing'
      ? {
          text: 'Menyinkronkan data...',
        }
      : {
          text: 'Mode offline',
        };

  return (
    <div className="min-h-screen bg-[#F3F3EE] text-zinc-900 flex flex-col lg:flex-row">
      {/* Floating Left Pill Sidebar (Desktop) */}
      <aside className="hidden lg:flex flex-col items-center justify-between w-[88px] py-5 pl-5 pr-2 shrink-0 sticky top-0 h-screen no-print z-30">
        {/* Top Brand Mark */}
        <button
          onClick={() => onSelectModule('home')}
          title="E-Rapot MTs Darul Irfan"
          className="w-12 h-12 rounded-2xl bg-white shadow-soft border border-black/[0.04] p-1 flex items-center justify-center hover:scale-105 transition"
        >
          <MadrasahLogo className="w-full h-full" idSuffix="sidebar" />
        </button>

        {/* Center Floating Pill Nav */}
        <nav
          aria-label="Navigasi Utama"
          className="bg-white rounded-[36px] py-3 px-2.5 shadow-pill border border-black/[0.04] flex flex-col items-center gap-2"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <div key={item.id} className="relative group">
                <button
                  onClick={() => onSelectModule(item.id)}
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 ${
                    isActive
                      ? 'bg-zinc-900 text-white shadow-md scale-105'
                      : 'text-zinc-500 hover:bg-[#F3F3EE] hover:text-zinc-900'
                  }`}
                  aria-label={item.label}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.2 : 1.9} />
                </button>
                {/* Floating Tooltip Pill */}
                <span className="pointer-events-none absolute left-14 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl bg-zinc-900 text-white text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 translate-x-[-4px] group-hover:translate-x-0 transition-all shadow-lg z-50">
                  {item.label}
                </span>
              </div>
            );
          })}
        </nav>

        {/* Bottom DB Status & Logout */}
        <div className="bg-white rounded-full p-2 shadow-soft border border-black/[0.04] flex flex-col items-center gap-1.5">
          <button
            onClick={onRefresh}
            title="Sinkronkan ulang dari Supabase E-Rapot"
            className="w-9 h-9 rounded-full hover:bg-[#F3F3EE] text-zinc-600 flex items-center justify-center transition"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#5C8D73]' : ''}`} />
          </button>
          <div
            title={syncBadge.text}
            className={`w-9 h-9 rounded-full flex items-center justify-center ${
              syncStatus === 'connected'
                ? 'bg-emerald-50 text-emerald-700'
                : syncStatus === 'syncing'
                ? 'bg-sky-50 text-sky-600'
                : 'bg-amber-50 text-amber-700'
            }`}
          >
            {syncStatus === 'connected' ? (
              <CloudCheck className="w-4 h-4" />
            ) : syncStatus === 'syncing' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CloudOff className="w-4 h-4" />
            )}
          </div>
          {onLogout && (
            <button
              onClick={onLogout}
              title={`Keluar (${currentUser?.email || 'Guru'})`}
              className="w-9 h-9 rounded-full hover:bg-rose-50 text-zinc-500 hover:text-rose-600 flex items-center justify-center transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 lg:pb-8">
        {/* Top Header Bar */}
        <header className="px-4 sm:px-6 lg:px-8 pt-5 pb-4 no-print relative z-20">
          <div className="max-w-[1380px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <button
                onClick={() => onSelectModule('home')}
                className="lg:hidden w-11 h-11 rounded-2xl bg-white shadow-soft border border-black/[0.04] p-1 shrink-0"
              >
                <MadrasahLogo className="w-full h-full" idSuffix="mobile" />
              </button>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-zinc-900">
                    {activeMeta.title}
                  </h1>
                  {activeModule !== 'home' && (
                    <button
                      onClick={() => onSelectModule('home')}
                      className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white hover:bg-zinc-900 hover:text-white text-zinc-600 border border-black/[0.06] transition"
                    >
                      ← Kembali ke 4 Menu
                    </button>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">{activeMeta.subtitle}</p>
              </div>
            </div>

            {/* Right Controls: Always-Available Global Search (Ctrl+K) + Sync + User */}
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1 md:w-72">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={globalSearch}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => onGlobalSearchChange(e.target.value)}
                  placeholder="Cari santri / kelas (Ctrl+K)..."
                  className="w-full bg-white pl-4 pr-16 py-2.5 rounded-full text-xs sm:text-sm border border-black/[0.05] shadow-soft focus:outline-none focus:ring-2 focus:ring-[#5C8D73]/40 placeholder:text-zinc-400"
                />
                {globalSearch && (
                  <button
                    type="button"
                    onClick={() => onGlobalSearchChange('')}
                    className="absolute right-11 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700"
                    aria-label="Hapus pencarian"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <span className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center pointer-events-none">
                  <Search className="w-3.5 h-3.5" />
                </span>

                {/* Instant Quick-Jump Dropdown (when searching on any page) */}
                {searchFocused && globalSearch.trim().length > 0 && (
                  <div className="absolute right-0 mt-2 w-full sm:w-[420px] bg-white rounded-[22px] shadow-2xl border border-black/[0.07] p-3 z-50 max-h-[380px] overflow-y-auto">
                    <div className="flex items-center justify-between px-2 pb-2 border-b border-zinc-100">
                      <span className="text-[11px] font-extrabold text-zinc-800">
                        Hasil Cepat ({quickSearchMatches.length})
                      </span>
                      <span className="text-[10px] text-zinc-400">Klik mapel untuk lompat</span>
                    </div>
                    {quickSearchMatches.length === 0 ? (
                      <p className="text-xs text-zinc-500 py-5 text-center">
                        Santri &quot;{globalSearch}&quot; tidak ditemukan.
                      </p>
                    ) : (
                      <div className="divide-y divide-zinc-100 mt-1">
                        {quickSearchMatches.map((s) => (
                          <div key={s.id} className="py-2 px-2 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-zinc-900">{s.nama}</span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F3F3EE] text-zinc-600">
                                {s.kelas}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {[
                                { key: 'imla', label: "Imla'" },
                                { key: 'tahfidz', label: 'Tahfidz' },
                                { key: 'ibadah', label: 'Ibadah' },
                                { key: 'hadis', label: 'Hadis' },
                              ].map((m) => {
                                const rec = assessmentsByModule[m.key]?.[s.id];
                                return (
                                  <button
                                    key={m.key}
                                    type="button"
                                    onMouseDown={() => {
                                      onJumpToStudent?.(m.key, s.id, s.kelas);
                                      onGlobalSearchChange('');
                                      setSearchFocused(false);
                                    }}
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition ${
                                      rec
                                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                        : 'bg-[#F3F3EE] text-zinc-600 hover:bg-zinc-900 hover:text-white'
                                    }`}
                                  >
                                    {m.label}: {rec ? Number(rec.final_score).toFixed(0) : 'Input'}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {currentUser && (
                <div className="hidden xl:inline-flex items-center gap-2 pl-2 pr-3.5 py-1.5 rounded-full bg-white border border-black/[0.05] shadow-soft">
                  <div className="w-7 h-7 rounded-full bg-[#2D5A43] text-white text-[10px] font-extrabold flex items-center justify-center">
                    G1
                  </div>
                  <span className="text-xs font-bold text-zinc-700">{currentUser.email}</span>
                </div>
              )}

              <button
                onClick={onRefresh}
                className="lg:hidden w-10 h-10 rounded-full bg-white shadow-soft border border-black/[0.05] flex items-center justify-center text-zinc-700"
                title="Refresh Data"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#5C8D73]' : ''}`} />
              </button>

              {onLogout && (
                <button
                  onClick={onLogout}
                  className="lg:hidden w-10 h-10 rounded-full bg-white shadow-soft border border-black/[0.05] flex items-center justify-center text-rose-600"
                  title="Keluar"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main View */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1380px] mx-auto">{children}</div>
        </main>
      </div>

      {/* Mobile Floating Bottom Pill Bar */}
      <nav className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-white/95 backdrop-blur-md rounded-full px-2.5 py-2 shadow-pill border border-black/[0.06] flex items-center gap-1 max-w-[94vw] overflow-x-auto no-print">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectModule(item.id)}
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-full text-xs font-bold transition-all shrink-0 ${
                isActive
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {isActive && (
                <span className="whitespace-nowrap">
                  {item.id === 'home' ? 'Home' : item.label.split(' ')[0]}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

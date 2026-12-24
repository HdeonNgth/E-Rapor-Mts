import React, { useMemo } from 'react';
import {
  Users,
  CheckCircle2,
  ArrowUpRight,
  PenTool,
  BookOpen,
  Compass,
  ScrollText,
  Award,
  FileSpreadsheet,
  ChevronRight,
  UserPlus,
} from 'lucide-react';
import { ROMBEL_LIST } from '../data/students';

function ProgressRing({ percent = 0, color = '#18181B' }) {
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference;

  return (
    <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 46 46">
        <circle cx="23" cy="23" r={radius} fill="none" stroke="#ECECE6" strokeWidth="3.8" />
        <circle
          cx="23"
          cy="23"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute text-[10px] font-extrabold text-zinc-800">{percent}%</span>
    </div>
  );
}

const MODULE_CARDS = [
  {
    id: 'imla',
    title: "Ujian Praktik Imla'",
    subtitle: 'Dikte Bahasa Arab • 4 Aspek',
    arabic: 'إملاء',
    badge: 'KKM 75',
    metaRight: 'Bobot 50/25/15/10%',
    icon: PenTool,
    bannerClass: 'from-[#DDF1E5] via-[#EAF7EF] to-[#F7FBF8]',
    accentColor: '#2D6A4F',
    ringBorder: 'hover:border-[#2D6A4F]/40',
    ctaText: "Input Nilai Imla'",
  },
  {
    id: 'tahfidz',
    title: "Tahfidz Al-Qur'an",
    subtitle: 'Juz 30 & Juz 29 • 48 Surat',
    arabic: 'تحفيظ',
    badge: 'KKTP 66',
    metaRight: '6 Aspek + 48 Surat',
    icon: BookOpen,
    bannerClass: 'from-[#FCECD6] via-[#FDF4E7] to-[#FEFBF6]',
    accentColor: '#B45309',
    ringBorder: 'hover:border-[#B45309]/40',
    ctaText: 'Input Nilai Tahfidz',
  },
  {
    id: 'ibadah',
    title: 'Praktik Ibadah',
    subtitle: 'Sholat Subuh & Doa Qunut',
    arabic: 'عبادة',
    badge: 'KKTP 66',
    metaRight: '9 Komponen + KBC',
    icon: Compass,
    bannerClass: 'from-[#DFEEFA] via-[#EDF5FC] to-[#F7FAFD]',
    accentColor: '#0369A1',
    ringBorder: 'hover:border-[#0369A1]/40',
    ctaText: 'Input Nilai Ibadah',
  },
  {
    id: 'hadis',
    title: 'Hadis Arbain',
    subtitle: 'Nyoret & Mengartikan • Bab 1–7',
    arabic: 'الحديث',
    badge: 'KKM 75',
    metaRight: 'Nyoret 50% • Artikan 50%',
    icon: ScrollText,
    bannerClass: 'from-[#ECE4FA] via-[#F4EFFC] to-[#FAF8FD]',
    accentColor: '#6D28D9',
    ringBorder: 'hover:border-[#6D28D9]/40',
    ctaText: 'Input Nilai Hadis',
  },
];

export default function HomeDashboard({
  students,
  assessmentsByModule,
  onSelectModule,
  onOpenRombel,
  onJumpToStudent,
  globalSearch,
}) {
  const totalStudents = students.length || 315;

  const moduleStats = useMemo(() => {
    const out = {};
    ['imla', 'tahfidz', 'ibadah', 'hadis'].forEach((key) => {
      const map = assessmentsByModule[key] || {};
      const entries = Object.values(map);
      const count = entries.length;
      const avg =
        count > 0
          ? entries.reduce((sum, a) => sum + (Number(a.final_score) || 0), 0) / count
          : 0;
      const tuntas = entries.filter((a) => a.is_tuntas).length;
      const pct = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
      out[key] = { count, avg, tuntas, pct };
    });
    return out;
  }, [assessmentsByModule, totalStudents]);

  const globalSummary = useMemo(() => {
    const allEntries = [
      ...Object.values(assessmentsByModule.imla || {}),
      ...Object.values(assessmentsByModule.tahfidz || {}),
      ...Object.values(assessmentsByModule.ibadah || {}),
      ...Object.values(assessmentsByModule.hadis || {}),
    ];
    const totalAssessed = allEntries.length;
    const avgAll =
      totalAssessed > 0
        ? allEntries.reduce((s, a) => s + (Number(a.final_score) || 0), 0) / totalAssessed
        : 0;
    const tuntasAll = allEntries.filter((a) => a.is_tuntas).length;
    const tuntasRate = totalAssessed > 0 ? Math.round((tuntasAll / totalAssessed) * 100) : 0;
    return { totalAssessed, maxTotal: totalStudents * 4, avgAll, tuntasAll, tuntasRate };
  }, [assessmentsByModule, totalStudents]);

  const rombelProgress = useMemo(() => {
    return ROMBEL_LIST.map((rombel) => {
      const members = students.filter((s) => s.kelas === rombel);
      const maxSlots = members.length * 4;
      let filled = 0;
      members.forEach((s) => {
        if (assessmentsByModule.imla?.[s.id]) filled += 1;
        if (assessmentsByModule.tahfidz?.[s.id]) filled += 1;
        if (assessmentsByModule.ibadah?.[s.id]) filled += 1;
        if (assessmentsByModule.hadis?.[s.id]) filled += 1;
      });
      const pct = maxSlots > 0 ? Math.round((filled / maxSlots) * 100) : 0;
      return { rombel, count: members.length, filled, maxSlots, pct };
    });
  }, [students, assessmentsByModule]);

  const realBarData = [
    { label: 'IM', val: moduleStats.imla.avg, pct: moduleStats.imla.pct },
    { label: 'TH', val: moduleStats.tahfidz.avg, pct: moduleStats.tahfidz.pct },
    { label: 'IB', val: moduleStats.ibadah.avg, pct: moduleStats.ibadah.pct },
    { label: 'HD', val: moduleStats.hadis.avg, pct: moduleStats.hadis.pct },
  ];

  return (
    <div className="space-y-6">
      {/* ROW 1 (ABOVE THE FOLD): 4 KOTAK UTAMA PILIH NILAI */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-zinc-900">
              Pilih Mata Pelajaran Ujian Praktik
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Klik salah satu modul di bawah untuk mulai menginput atau merekap nilai.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onSelectModule('students')}
              className="px-4 py-2 rounded-full bg-zinc-900 hover:bg-[#2D5A43] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Tambah Data Siswa
            </button>
            <button
              onClick={() => onSelectModule('leger')}
              className="px-4 py-2 rounded-full bg-white hover:bg-zinc-900 hover:text-white text-zinc-700 border border-black/[0.06] text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Leger &amp; Cetak Massal
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {MODULE_CARDS.map((card) => {
            const Icon = card.icon;
            const st = moduleStats[card.id];
            return (
              <button
                key={card.id}
                onClick={() => onSelectModule(card.id)}
                className={`group text-left bg-white rounded-[28px] p-4 shadow-soft hover:shadow-xl border border-black/[0.05] ${card.ringBorder} transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between`}
              >
                <div>
                  {/* Pastel Graphic Banner with subtle Islamic geometric motif */}
                  <div
                    className={`relative h-32 rounded-[20px] bg-gradient-to-br ${card.bannerClass} p-4 flex items-center justify-between overflow-hidden`}
                  >
                    {/* Subtle Decorative Geometric SVG */}
                    <svg
                      className="absolute -right-6 -bottom-6 w-32 h-32 opacity-[0.14] pointer-events-none"
                      viewBox="0 0 100 100"
                      fill="none"
                    >
                      <polygon
                        points="50,5 62,38 95,50 62,62 50,95 38,62 5,50 38,38"
                        stroke={card.accentColor}
                        strokeWidth="2.5"
                      />
                      <circle cx="50" cy="50" r="24" stroke={card.accentColor} strokeWidth="1.5" />
                    </svg>

                    <div className="relative z-10 flex flex-col justify-between h-full">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-xs text-[11px] font-bold text-zinc-700 w-fit shadow-2xs">
                        <Icon className="w-3.5 h-3.5" style={{ color: card.accentColor }} />
                        {card.badge}
                      </span>
                      <span className="text-[11px] font-semibold text-zinc-600/95">
                        {card.metaRight}
                      </span>
                    </div>

                    <div className="relative z-10 w-16 h-16 rounded-2xl bg-white/90 backdrop-blur-xs shadow-sm flex items-center justify-center border border-white group-hover:scale-105 transition-transform">
                      <span
                        className="font-arabic text-2xl font-bold leading-none"
                        style={{ color: card.accentColor }}
                      >
                        {card.arabic}
                      </span>
                    </div>
                  </div>

                  {/* Card Title + Circular Progress Ring */}
                  <div className="mt-4 px-1 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-extrabold text-zinc-900 truncate group-hover:text-[#2D6A4F] transition">
                        {card.title}
                      </h3>
                      <p className="text-xs text-zinc-500 truncate mt-0.5">{card.subtitle}</p>
                    </div>
                    <ProgressRing percent={st.pct} color={card.accentColor} />
                  </div>

                  {/* 3-Column Mini Stats Strip */}
                  <div className="mt-4 pt-3.5 border-t border-zinc-100 grid grid-cols-3 gap-2 px-1 text-center">
                    <div>
                      <p className="text-[10px] font-medium text-zinc-400">Sudah Dinilai</p>
                      <p className="text-xs font-extrabold text-zinc-900 mt-0.5">
                        {st.count}/{totalStudents}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-zinc-400">Rata-Rata</p>
                      <p className="text-xs font-extrabold text-zinc-900 mt-0.5">
                        {st.avg.toFixed(1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-zinc-400">Tuntas</p>
                      <p className="text-xs font-extrabold text-emerald-700 mt-0.5">
                        {st.tuntas}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom Pill CTA */}
                <div className="mt-4 pt-1">
                  <div className="w-full py-2.5 px-4 rounded-full bg-[#F3F3EE] group-hover:bg-zinc-900 text-zinc-800 group-hover:text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5">
                    <span>{card.ctaText}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ROW 2: 4 RINGKASAN KPI + GRAFIK NYATA PER MAPEL */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1 */}
        <button
          onClick={() => onSelectModule('students')}
          className="text-left bg-white rounded-[24px] p-5 shadow-soft border border-black/[0.04] hover:border-zinc-300 transition flex items-center justify-between group"
        >
          <div>
            <p className="text-xs font-medium text-zinc-500">Total Peserta Didik</p>
            <p className="text-3xl font-extrabold tracking-tight text-zinc-900 mt-1">
              {totalStudents}
            </p>
            <p className="text-[11px] font-semibold text-[#2D6A4F] mt-1 inline-flex items-center gap-0.5">
              Kelola Data Santri <ChevronRight className="w-3 h-3" />
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#F3F3EE] group-hover:bg-zinc-900 group-hover:text-white text-zinc-700 flex items-center justify-center transition">
            <Users className="w-5 h-5" />
          </div>
        </button>

        {/* Card 2 */}
        <div className="bg-white rounded-[24px] p-5 shadow-soft border border-black/[0.04] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-500">Nilai Terinput</p>
            <p className="text-3xl font-extrabold tracking-tight text-zinc-900 mt-1">
              {globalSummary.totalAssessed}
              <span className="text-sm font-semibold text-zinc-400"> / {globalSummary.maxTotal}</span>
            </p>
            <p className="text-[11px] font-medium text-emerald-700 mt-1">
              Tersimpan otomatis di database
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#E3F3E9] text-[#2D6A4F] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-[24px] p-5 shadow-soft border border-black/[0.04] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-500">Rata-Rata Global</p>
            <p className="text-3xl font-extrabold tracking-tight text-zinc-900 mt-1">
              {globalSummary.avgAll.toFixed(1)}
            </p>
            <p className="text-[11px] font-medium text-zinc-400 mt-1">Dari seluruh mapel praktik</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#F9EFE0] text-[#B45309] flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>

        {/* Card 4: Sage Green Hero Card with REAL Dynamic Per-Module Bar Chart */}
        <div className="bg-gradient-to-br from-[#5C8D73] to-[#3B6B52] text-white rounded-[24px] p-5 shadow-soft flex items-center justify-between gap-3 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-xs font-medium text-emerald-100/90">Ketuntasan Global</p>
            <p className="text-3xl font-extrabold tracking-tight mt-1">
              {globalSummary.tuntasRate}%
            </p>
            <p className="text-[11px] text-emerald-100/80 mt-1">
              {globalSummary.tuntasAll} penilaian tuntas
            </p>
          </div>

          {/* Real Dynamic Bar Chart per Module (IM / TH / IB / HD) */}
          <div className="relative z-10 flex items-end gap-2 h-14 px-2 py-1 rounded-xl bg-black/15">
            {realBarData.map((b) => {
              const barHeight = Math.max(12, Math.round(b.val));
              return (
                <div
                  key={b.label}
                  className="flex flex-col items-center gap-1"
                  title={`${b.label}: Rata-rata ${b.val.toFixed(1)} (${b.pct}% terisi)`}
                >
                  <div className="w-3.5 h-8 bg-white/20 rounded-full flex items-end overflow-hidden">
                    <div
                      className="w-full bg-white rounded-full transition-all duration-500"
                      style={{ height: `${barHeight}%` }}
                    />
                  </div>
                  <span className="text-[8px] font-bold text-emerald-50/90">{b.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ROW 3: INTERACTIVE 12 ROMBEL PROGRESS GRID */}
      <section className="bg-white rounded-[26px] p-5 shadow-soft border border-black/[0.04]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-extrabold text-zinc-900">
              Progres Penilaian per Rombel (12 Kelas)
            </h2>
            <p className="text-xs text-zinc-500">
              Klik salah satu kartu kelas untuk langsung membuka Leger Gabungan 4 Mapel &amp; Cetak Massal rombel tersebut.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {rombelProgress.map((r) => (
            <button
              key={r.rombel}
              onClick={() => onOpenRombel(r.rombel)}
              className="text-left p-3.5 rounded-2xl bg-[#F8F8F5] hover:bg-zinc-900 hover:text-white border border-black/[0.04] transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-zinc-900 group-hover:text-white">
                  {r.rombel}
                </span>
                <span className="text-[10px] font-bold text-zinc-500 group-hover:text-emerald-300">
                  {r.pct}%
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-zinc-200 group-hover:bg-white/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#5C8D73] group-hover:bg-emerald-400 transition-all duration-500"
                  style={{ width: `${r.pct}%` }}
                />
              </div>
              <p className="text-[10px] text-zinc-500 group-hover:text-zinc-300 mt-1.5">
                {r.filled}/{r.maxSlots} nilai • {r.count} santri
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

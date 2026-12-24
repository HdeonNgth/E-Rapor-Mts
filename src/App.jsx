import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { MASTER_STUDENTS } from './data/students';
import LoginPage from './components/LoginPage';
import ConfirmModal from './components/ConfirmModal';
import Layout from './components/Layout';
import HomeDashboard from './components/HomeDashboard';
import ImlaModule from './modules/ImlaModule';
import TahfidzModule from './modules/TahfidzModule';
import IbadahModule from './modules/IbadahModule';
import HadisModule from './modules/HadisModule';
import LegerTerpaduModule from './modules/LegerTerpaduModule';
import StudentsModule from './modules/StudentsModule';

const DEFAULT_SETTINGS = {
  imla: {
    module_key: 'imla',
    tahun: '2026/2027',
    semester: 'Ganjil',
    kkm: 75,
    tanggal: '2026-12-20',
    guru: "Guru Penguji Imla'",
  },
  tahfidz: {
    module_key: 'tahfidz',
    tahun: '2026/2027',
    semester: 'Ganjil',
    kkm: 66,
    tanggal: '2026-12-20',
    guru: 'Ust. Pembimbing Tahfidz',
  },
  ibadah: {
    module_key: 'ibadah',
    tahun: '2026/2027',
    semester: 'Ganjil',
    kkm: 66,
    tanggal: '2026-11-30',
    guru: 'Hj. Iis Aisyaturrohimah, S.Ag',
  },
  hadis: {
    module_key: 'hadis',
    tahun: '2026/2027',
    semester: 'Ganjil',
    kkm: 75,
    tanggal: '2026-12-20',
    guru: 'Guru Penguji Hadis Arbain',
  },
};

const EMPTY_ASSESSMENTS = {
  imla: {},
  tahfidz: {},
  ibadah: {},
  hadis: {},
};

const LS_AUTH_KEY = 'erapot_di_auth_session_v1';
const LS_ASSESSMENTS_KEY = 'erapot_di_assessments_cache_v1';
const LS_SETTINGS_KEY = 'erapot_di_settings_cache_v1';

function readLocalCache(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeLocalCache(key, value) {
  try {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // ignore storage errors
  }
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => readLocalCache(LS_AUTH_KEY, null));
  const [activeModule, setActiveModule] = useState('home');
  const [globalSearch, setGlobalSearch] = useState('');
  const [initialSelection, setInitialSelection] = useState(null);
  const [legerInitialKelas, setLegerInitialKelas] = useState('VII A');

  const [students, setStudents] = useState(MASTER_STUDENTS);
  const [settingsByModule, setSettingsByModule] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readLocalCache(LS_SETTINGS_KEY, {}),
  }));
  const [assessmentsByModule, setAssessmentsByModule] = useState(() => ({
    ...EMPTY_ASSESSMENTS,
    ...readLocalCache(LS_ASSESSMENTS_KEY, {}),
  }));

  const [syncStatus, setSyncStatus] = useState(isSupabaseConfigured ? 'syncing' : 'offline');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ open: false });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchAllFromSupabase = useCallback(
    async ({ silent = false } = {}) => {
      if (!isSupabaseConfigured || !supabase) {
        setSyncStatus('offline');
        return;
      }

      setIsRefreshing(true);
      setSyncStatus('syncing');

      try {
        const [studentsRes, settingsRes, assessmentsRes] = await Promise.all([
          supabase
            .from('students')
            .select('*')
            .order('kelas', { ascending: true })
            .order('no_absen', { ascending: true }),
          supabase.from('app_settings').select('*'),
          supabase.from('assessments').select('*'),
        ]);

        if (studentsRes.error) throw studentsRes.error;
        if (settingsRes.error) throw settingsRes.error;
        if (assessmentsRes.error) throw assessmentsRes.error;

        if (studentsRes.data && studentsRes.data.length > 0) {
          setStudents(studentsRes.data);
        } else {
          setStudents(MASTER_STUDENTS);
        }

        if (settingsRes.data && settingsRes.data.length > 0) {
          const mergedSettings = { ...DEFAULT_SETTINGS };
          settingsRes.data.forEach((row) => {
            if (row.module_key && mergedSettings[row.module_key]) {
              mergedSettings[row.module_key] = {
                ...mergedSettings[row.module_key],
                ...row,
              };
            }
          });
          setSettingsByModule(mergedSettings);
          writeLocalCache(LS_SETTINGS_KEY, mergedSettings);
        }

        const grouped = { imla: {}, tahfidz: {}, ibadah: {}, hadis: {} };
        (assessmentsRes.data || []).forEach((row) => {
          if (grouped[row.module_key]) {
            grouped[row.module_key][row.student_id] = row;
          }
        });
        setAssessmentsByModule(grouped);
        writeLocalCache(LS_ASSESSMENTS_KEY, grouped);

        setSyncStatus('connected');
        if (!silent) {
          showToast('Data berhasil disinkronkan dari Supabase E-Rapot.');
        }
      } catch (err) {
        console.error('Supabase sync error:', err);
        setSyncStatus('offline');
        if (!silent) {
          showToast('Gagal sinkronisasi ke Supabase. Menggunakan cache lokal.', 'error');
        }
      } finally {
        setIsRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (currentUser) {
      fetchAllFromSupabase({ silent: true });
    }
  }, [currentUser, fetchAllFromSupabase]);

  const handleLoginSuccess = useCallback(
    (user) => {
      setCurrentUser(user);
      writeLocalCache(LS_AUTH_KEY, user);
      showToast(`Selamat datang, ${user.email}`);
    },
    [showToast]
  );

  const handleRequestLogout = useCallback(() => {
    setConfirmDialog({
      open: true,
      title: 'Keluar dari E-Rapot?',
      message: `Anda login sebagai ${currentUser?.email}. Data yang sudah disimpan tetap aman di Supabase E-Rapot.`,
      confirmText: 'Ya, Keluar',
      danger: false,
      onConfirm: () => {
        setConfirmDialog({ open: false });
        setCurrentUser(null);
        writeLocalCache(LS_AUTH_KEY, null);
        setActiveModule('home');
      },
    });
  }, [currentUser]);

  const handleSaveSettings = useCallback(
    async (moduleKey, nextSettings) => {
      const merged = {
        ...settingsByModule[moduleKey],
        ...nextSettings,
        module_key: moduleKey,
        updated_at: new Date().toISOString(),
      };

      setSettingsByModule((prev) => {
        const updated = { ...prev, [moduleKey]: merged };
        writeLocalCache(LS_SETTINGS_KEY, updated);
        return updated;
      });

      if (isSupabaseConfigured && supabase) {
        try {
          const { error } = await supabase.from('app_settings').upsert(
            {
              module_key: moduleKey,
              tahun: merged.tahun,
              semester: merged.semester,
              kkm: Number(merged.kkm) || 75,
              tanggal: merged.tanggal,
              guru: merged.guru,
              updated_at: merged.updated_at,
            },
            { onConflict: 'module_key' }
          );
          if (error) throw error;
          setSyncStatus('connected');
        } catch (err) {
          console.error('Failed to save settings:', err);
          setSyncStatus('offline');
          showToast('Pengaturan tersimpan lokal (gagal sync Supabase).', 'error');
          return;
        }
      }
      showToast('Pengaturan modul berhasil disimpan.');
    },
    [settingsByModule, showToast]
  );

  const handleSaveAssessment = useCallback(
    async (moduleKey, studentId, payload) => {
      const record = {
        student_id: studentId,
        module_key: moduleKey,
        scores: payload.scores || {},
        extra: payload.extra || {},
        final_score: Number(payload.final_score) || 0,
        predikat: payload.predikat || '',
        is_tuntas: Boolean(payload.is_tuntas),
        deskripsi: payload.deskripsi || '',
        updated_at: new Date().toISOString(),
      };

      setAssessmentsByModule((prev) => {
        const next = {
          ...prev,
          [moduleKey]: {
            ...prev[moduleKey],
            [studentId]: record,
          },
        };
        writeLocalCache(LS_ASSESSMENTS_KEY, next);
        return next;
      });

      if (isSupabaseConfigured && supabase) {
        try {
          const { data, error } = await supabase
            .from('assessments')
            .upsert(record, { onConflict: 'student_id,module_key' })
            .select()
            .single();

          if (error) throw error;

          if (data) {
            setAssessmentsByModule((prev) => {
              const next = {
                ...prev,
                [moduleKey]: {
                  ...prev[moduleKey],
                  [studentId]: data,
                },
              };
              writeLocalCache(LS_ASSESSMENTS_KEY, next);
              return next;
            });
          }
          setSyncStatus('connected');
          showToast('Nilai berhasil disimpan ke Supabase E-Rapot.');
        } catch (err) {
          console.error('Failed to save assessment:', err);
          setSyncStatus('offline');
          showToast('Nilai tersimpan di cache lokal, namun gagal sync ke Supabase.', 'error');
        }
      } else {
        showToast('Nilai tersimpan di perangkat (mode offline).', 'info');
      }
    },
    [showToast]
  );

  const handleDeleteAssessment = useCallback(
    (moduleKey, studentId, studentName) => {
      setConfirmDialog({
        open: true,
        title: `Hapus Nilai ${moduleKey.toUpperCase()}?`,
        message: `Nilai ${moduleKey.toUpperCase()} untuk ${studentName || 'santri ini'} akan dihapus permanen dari Supabase E-Rapot.`,
        confirmText: 'Ya, Hapus Nilai',
        danger: true,
        onConfirm: async () => {
          setConfirmDialog({ open: false });

          setAssessmentsByModule((prev) => {
            const copy = { ...prev[moduleKey] };
            delete copy[studentId];
            const next = { ...prev, [moduleKey]: copy };
            writeLocalCache(LS_ASSESSMENTS_KEY, next);
            return next;
          });

          if (isSupabaseConfigured && supabase) {
            try {
              const { error } = await supabase
                .from('assessments')
                .delete()
                .eq('student_id', studentId)
                .eq('module_key', moduleKey);

              if (error) throw error;
              setSyncStatus('connected');
              showToast(`Nilai ${studentName || 'santri'} berhasil dihapus.`);
            } catch (err) {
              console.error('Failed to delete assessment:', err);
              setSyncStatus('offline');
              showToast('Dihapus lokal, namun gagal menghapus di Supabase.', 'error');
            }
          } else {
            showToast(`Nilai ${studentName || 'santri'} dihapus secara lokal.`);
          }
        },
      });
    },
    [showToast]
  );

  const handleSaveStudent = useCallback(
    async (studentRow) => {
      setStudents((prev) => {
        const exists = prev.some((s) => s.id === studentRow.id);
        const updated = exists
          ? prev.map((s) => (s.id === studentRow.id ? { ...s, ...studentRow } : s))
          : [...prev, studentRow];
        return updated.sort((a, b) =>
          a.kelas === b.kelas ? (a.no_absen || 0) - (b.no_absen || 0) : a.kelas.localeCompare(b.kelas)
        );
      });

      if (isSupabaseConfigured && supabase) {
        try {
          const { error } = await supabase
            .from('students')
            .upsert(studentRow, { onConflict: 'id' });
          if (error) throw error;
          setSyncStatus('connected');
          showToast(`Data santri "${studentRow.nama}" tersimpan ke Supabase.`);
        } catch (err) {
          console.error('Failed to save student:', err);
          setSyncStatus('offline');
          showToast('Gagal menyimpan data santri ke Supabase.', 'error');
        }
      }
    },
    [showToast]
  );

  const handleBulkSaveStudents = useCallback(
    async (studentRows) => {
      if (!studentRows || studentRows.length === 0) return;

      setStudents((prev) => {
        const updated = [...prev, ...studentRows];
        return updated.sort((a, b) =>
          a.kelas === b.kelas ? (a.no_absen || 0) - (b.no_absen || 0) : a.kelas.localeCompare(b.kelas)
        );
      });

      if (isSupabaseConfigured && supabase) {
        try {
          const { error } = await supabase
            .from('students')
            .upsert(studentRows, { onConflict: 'id' });
          if (error) throw error;
          setSyncStatus('connected');
          showToast(`${studentRows.length} siswa baru berhasil ditambahkan.`);
        } catch (err) {
          console.error('Failed to bulk save students:', err);
          setSyncStatus('offline');
          showToast('Gagal menyimpan daftar siswa massal ke server.', 'error');
        }
      }
    },
    [showToast]
  );

  const handleDeleteStudent = useCallback(
    (studentId, studentName) => {
      setConfirmDialog({
        open: true,
        title: 'Hapus Data Santri?',
        message: `Santri "${studentName}" beserta seluruh nilai praktiknya akan dihapus permanen dari database.`,
        confirmText: 'Ya, Hapus Santri',
        danger: true,
        onConfirm: async () => {
          setConfirmDialog({ open: false });
          setStudents((prev) => prev.filter((s) => s.id !== studentId));
          setAssessmentsByModule((prev) => {
            const next = { ...prev };
            ['imla', 'tahfidz', 'ibadah', 'hadis'].forEach((k) => {
              const copy = { ...next[k] };
              delete copy[studentId];
              next[k] = copy;
            });
            writeLocalCache(LS_ASSESSMENTS_KEY, next);
            return next;
          });

          if (isSupabaseConfigured && supabase) {
            try {
              const { error } = await supabase.from('students').delete().eq('id', studentId);
              if (error) throw error;
              setSyncStatus('connected');
              showToast(`Data santri "${studentName}" berhasil dihapus.`);
            } catch (err) {
              console.error('Failed to delete student:', err);
              setSyncStatus('offline');
              showToast('Gagal menghapus santri di Supabase.', 'error');
            }
          }
        },
      });
    },
    [showToast]
  );

  const handleSelectModule = useCallback((modId) => {
    setInitialSelection(null);
    setActiveModule(modId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenRombel = useCallback((rombel) => {
    setLegerInitialKelas(rombel);
    setActiveModule('leger');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToStudent = useCallback((modId, studentId, kelas) => {
    setInitialSelection({ studentId, kelas, ts: Date.now() });
    setActiveModule(modId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Protect entire app behind Login
  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <>
      <Layout
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
        globalSearch={globalSearch}
        onGlobalSearchChange={setGlobalSearch}
        students={students}
        assessmentsByModule={assessmentsByModule}
        onJumpToStudent={handleJumpToStudent}
        syncStatus={syncStatus}
        onRefresh={() => fetchAllFromSupabase({ silent: false })}
        isRefreshing={isRefreshing}
        currentUser={currentUser}
        onLogout={handleRequestLogout}
      >
        {activeModule === 'home' && (
          <HomeDashboard
            students={students}
            assessmentsByModule={assessmentsByModule}
            onSelectModule={handleSelectModule}
            onOpenRombel={handleOpenRombel}
            onJumpToStudent={handleJumpToStudent}
            globalSearch={globalSearch}
          />
        )}

        {activeModule === 'imla' && (
          <ImlaModule
            students={students}
            assessments={assessmentsByModule.imla}
            settings={settingsByModule.imla}
            onSaveSettings={handleSaveSettings}
            onSaveAssessment={handleSaveAssessment}
            onDeleteAssessment={handleDeleteAssessment}
            initialSelection={initialSelection}
            showToast={showToast}
          />
        )}

        {activeModule === 'tahfidz' && (
          <TahfidzModule
            students={students}
            assessments={assessmentsByModule.tahfidz}
            settings={settingsByModule.tahfidz}
            onSaveAssessment={handleSaveAssessment}
            onDeleteAssessment={handleDeleteAssessment}
            initialSelection={initialSelection}
            showToast={showToast}
          />
        )}

        {activeModule === 'ibadah' && (
          <IbadahModule
            students={students}
            assessments={assessmentsByModule.ibadah}
            settings={settingsByModule.ibadah}
            onSaveAssessment={handleSaveAssessment}
            onDeleteAssessment={handleDeleteAssessment}
            initialSelection={initialSelection}
            showToast={showToast}
          />
        )}

        {activeModule === 'hadis' && (
          <HadisModule
            students={students}
            assessments={assessmentsByModule.hadis}
            settings={settingsByModule.hadis}
            onSaveSettings={handleSaveSettings}
            onSaveAssessment={handleSaveAssessment}
            onDeleteAssessment={handleDeleteAssessment}
            initialSelection={initialSelection}
            showToast={showToast}
          />
        )}

        {activeModule === 'leger' && (
          <LegerTerpaduModule
            students={students}
            assessmentsByModule={assessmentsByModule}
            settingsByModule={settingsByModule}
            initialKelas={legerInitialKelas}
            onJumpToStudent={handleJumpToStudent}
            showToast={showToast}
          />
        )}

        {activeModule === 'students' && (
          <StudentsModule
            students={students}
            onSaveStudent={handleSaveStudent}
            onBulkSaveStudents={handleBulkSaveStudents}
            onDeleteStudent={handleDeleteStudent}
          />
        )}
      </Layout>

      {/* Reusable Modern Confirm Modal */}
      <ConfirmModal
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        danger={confirmDialog.danger}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog({ open: false })}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 no-print animate-fade-in">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-xs font-bold max-w-sm ${
              toast.type === 'error'
                ? 'bg-rose-950 text-rose-50 border-rose-800'
                : toast.type === 'info'
                ? 'bg-zinc-900 text-zinc-50 border-zinc-700'
                : 'bg-[#1D4E38] text-emerald-50 border-emerald-700/60'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
            ) : toast.type === 'info' ? (
              <Info className="w-4 h-4 text-sky-300 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            )}
            <span className="leading-snug">{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              className="ml-1 p-0.5 rounded-full hover:bg-white/15 transition"
              aria-label="Tutup notifikasi"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

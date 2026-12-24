import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import MadrasahLogo from './MadrasahLogo';

const VALID_USERS = [
  {
    email: 'guru1@rapor.id',
    password: 'login 1',
    name: 'Guru Penguji 1',
    role: 'Guru Penguji & Admin E-Rapot',
  },
];

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const normalizedEmail = email.trim().toLowerCase();
    const matched = VALID_USERS.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );

    setTimeout(() => {
      if (matched) {
        onLoginSuccess({
          email: matched.email,
          name: matched.name,
          role: matched.role,
          loggedInAt: new Date().toISOString(),
        });
      } else {
        setError('Email atau kata sandi salah. Periksa kembali kredensial akun guru Anda.');
        setLoading(false);
      }
    }, 250);
  }

  return (
    <div className="min-h-screen bg-[#F3F3EE] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[960px] bg-white rounded-[32px] shadow-soft border border-black/[0.05] overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="md:col-span-5 bg-gradient-to-br from-[#2D5A43] via-[#3B6B52] to-[#5C8D73] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle geometric circles */}
          <div className="absolute -top-16 -right-16 w-52 h-52 rounded-full bg-white/[0.07] pointer-events-none" />
          <div className="absolute -bottom-20 -left-16 w-64 h-64 rounded-full bg-white/[0.06] pointer-events-none" />

          <div className="relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-white/95 p-1.5 shadow-md flex items-center justify-center">
              <MadrasahLogo className="w-full h-full" idSuffix="login" />
            </div>
            <div className="mt-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold tracking-wide text-emerald-50">
                <ShieldCheck className="w-3.5 h-3.5" />
                Portal Guru Penguji
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-3 leading-tight">
                E-Rapot Ujian Praktik
              </h1>
              <p className="text-sm text-emerald-100/90 mt-2 leading-relaxed">
                MTs Darul Irfan Kota Serang • Tahun Ajaran 2026/2027
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 pt-6 border-t border-white/15 space-y-2.5 text-xs text-emerald-50/90">
            <p className="font-semibold text-white">4 Modul Penilaian Terpadu:</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="px-3 py-2 rounded-xl bg-white/10 font-medium">1. Praktik Imla&apos;</div>
              <div className="px-3 py-2 rounded-xl bg-white/10 font-medium">2. Tahfidz Juz 30 &amp; 29</div>
              <div className="px-3 py-2 rounded-xl bg-white/10 font-medium">3. Praktik Ibadah</div>
              <div className="px-3 py-2 rounded-xl bg-white/10 font-medium">4. Hadis Arbain</div>
            </div>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">
              Masuk ke Dashboard
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Silakan masuk menggunakan akun guru penguji untuk mengelola nilai dan mencetak raport.
            </p>

            {error && (
              <div className="mt-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Email Guru
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="guru1@rapor.id"
                    className="w-full bg-[#F8F8F5] pl-11 pr-4 py-3 rounded-2xl text-sm border border-zinc-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5C8D73]/40 focus:border-[#5C8D73] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full bg-[#F8F8F5] pl-11 pr-11 py-3 rounded-2xl text-sm border border-zinc-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5C8D73]/40 focus:border-[#5C8D73] transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 transition"
                    aria-label={showPass ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3.5 px-5 rounded-full bg-zinc-900 hover:bg-[#2D5A43] disabled:opacity-60 text-white text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>{loading ? 'Memverifikasi...' : 'Masuk ke E-Rapot'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-400">
              <span>MTs Darul Irfan Kota Serang</span>
              <span>Sistem Penilaian Terpadu</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, X } from 'lucide-react';
import type { AdminRole } from '../types/futsal';

interface LoginModalProps {
  isOpen: boolean;
  initialRole?: AdminRole;
  onClose: () => void;
  onLoginSuccess: (role: AdminRole) => void;
}

const ROLE_OPTIONS: Array<{
  id: AdminRole;
  label: string;
  description: string;
}> = [
  {
    id: 'senior',
    label: 'Admin Futsal Senior',
    description: 'Mengelola jadwal, tim, dan skor kategori Futsal Senior',
  },
  {
    id: 'junior',
    label: 'Admin Futsal Junior',
    description: 'Mengelola jadwal, tim, dan skor kategori Futsal Junior',
  },
  {
    id: 'super',
    label: 'Super Admin',
    description: 'Akses penuh untuk kategori Futsal Senior & Futsal Junior',
  },
];

function verifyAdminPassword(role: AdminRole, input: string): boolean {
  const expected: Record<AdminRole, string> = {
    senior: import.meta.env.VITE_ADMIN_SENIOR_PASSWORD || 'senior2026',
    junior: import.meta.env.VITE_ADMIN_JUNIOR_PASSWORD || 'junior2026',
    super: import.meta.env.VITE_ADMIN_SUPER_PASSWORD || 'rahasiaa',
  };
  return input === expected[role];
}

export function LoginModal({
  isOpen,
  initialRole = 'senior',
  onClose,
  onLoginSuccess,
}: LoginModalProps) {
  const [selectedRole, setSelectedRole] = useState<AdminRole>(initialRole);
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setSelectedRole(initialRole);
      setPassword('');
      setShowPassword(false);
      setError('');
    }
  }, [isOpen, initialRole]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Masukkan password admin terlebih dahulu.');
      return;
    }

    if (!verifyAdminPassword(selectedRole, password)) {
      setError('Password tidak sesuai untuk peran yang dipilih.');
      return;
    }

    onLoginSuccess(selectedRole);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600" aria-hidden="true" />
            <h2 id="login-modal-title" className="font-display text-lg font-bold text-slate-900">
              Login Admin Turnamen
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Tutup jendela login"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Pilih Peran / Kategori Admin
            </label>
            <div className="space-y-2">
              {ROLE_OPTIONS.map((opt) => {
                const isSelected = selectedRole === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSelectedRole(opt.id);
                      setError('');
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">{opt.label}</span>
                      <span
                        className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                          isSelected ? 'border-emerald-600' : 'border-slate-300'
                        }`}
                        aria-hidden="true"
                      >
                        {isSelected && <span className="h-2 w-2 rounded-full bg-emerald-600" />}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{opt.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Lock className="w-4 h-4" aria-hidden="true" />
              </div>
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                autoComplete="current-password"
                placeholder="Masukkan password admin"
                className="w-full rounded-lg border border-slate-300 pl-9 pr-10 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              Masuk
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

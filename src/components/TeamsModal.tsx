import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Team } from '../types/futsal';
import { TEAM_COLOR_OPTIONS, formatShortCode } from '../utils/tournament';

interface TeamsModalProps {
  isOpen: boolean;
  tournamentName: string;
  teams: Team[];
  onClose: () => void;
  onSave: (tournamentName: string, updatedTeams: Team[]) => void;
}

export function TeamsModal({
  isOpen,
  tournamentName,
  teams,
  onClose,
  onSave,
}: TeamsModalProps) {
  const [title, setTitle] = useState(tournamentName);
  const [draftTeams, setDraftTeams] = useState<Team[]>(teams);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTitle(tournamentName);
      setDraftTeams(teams.map((t) => ({ ...t })));
      setError('');
    }
  }, [isOpen, tournamentName, teams]);

  if (!isOpen) return null;

  const handleNameChange = (id: string, name: string) => {
    setDraftTeams((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              name,
              shortCode: formatShortCode(name),
            }
          : t
      )
    );
  };

  const handleColorChange = (id: string, color: string) => {
    setDraftTeams((prev) => prev.map((t) => (t.id === id ? { ...t, color } : t)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Nama turnamen tidak boleh kosong.');
      return;
    }
    if (draftTeams.some((t) => !t.name.trim())) {
      setError('Semua nama 4 tim peserta wajib diisi.');
      return;
    }
    onSave(
      title.trim(),
      draftTeams.map((t) => ({
        ...t,
        name: t.name.trim(),
        shortCode: formatShortCode(t.name),
      }))
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teams-modal-title"
    >
      <div className="w-full max-w-xl rounded-xl bg-white border border-slate-200 shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="teams-modal-title" className="font-display text-lg font-bold text-slate-900">
            Pengaturan Nama Turnamen & 4 Tim
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Tutup pengaturan tim"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Turnamen
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={70}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-700">
              Daftar 4 Tim Peserta
            </div>
            {draftTeams.map((team, idx) => (
              <div
                key={team.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50/70"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div
                    className="h-9 w-9 rounded-lg flex items-center justify-center text-xs font-display font-bold text-white shrink-0"
                    style={{ backgroundColor: team.color }}
                  >
                    {team.shortCode}
                  </div>
                  <div className="flex-1">
                    <label className="sr-only">Nama Tim {idx + 1}</label>
                    <input
                      type="text"
                      value={team.name}
                      onChange={(e) => handleNameChange(team.id, e.target.value)}
                      maxLength={32}
                      placeholder={`Nama Tim ${idx + 1}`}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {TEAM_COLOR_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleColorChange(team.id, opt.value)}
                      title={opt.label}
                      aria-label={`Pilih warna ${opt.label} untuk ${team.name}`}
                      className={`h-6 w-6 rounded-md transition-transform cursor-pointer ${
                        team.color === opt.value
                          ? 'ring-2 ring-slate-900 ring-offset-1 scale-105'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: opt.value }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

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
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

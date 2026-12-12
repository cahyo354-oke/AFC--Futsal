import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Match, Team } from '../types/futsal';
import { TeamCrest } from './TeamCrest';

interface ScoreModalProps {
  isOpen: boolean;
  match: Match | null;
  teams: Team[];
  allMatches: Match[];
  mode: 'score' | 'edit' | 'add';
  onClose: () => void;
  onSaveScore: (matchId: string, homeScore: number, awayScore: number) => void;
  onResetToScheduled: (matchId: string) => void;
  onSaveEdit: (updated: Match) => void;
  onAddMatch: (newMatch: Omit<Match, 'id'>) => void;
}

export function ScoreModal({
  isOpen,
  match,
  teams,
  allMatches,
  mode,
  onClose,
  onSaveScore,
  onResetToScheduled,
  onSaveEdit,
  onAddMatch,
}: ScoreModalProps) {
  const [homeScore, setHomeScore] = useState<string>('0');
  const [awayScore, setAwayScore] = useState<string>('0');
  const [homeTeamId, setHomeTeamId] = useState<string>('');
  const [awayTeamId, setAwayTeamId] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [referee, setReferee] = useState<string>('');
  const [alreadyFinished, setAlreadyFinished] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const knownReferees = ['Rachmat', 'Muhajir', 'Ridwan'];

  useEffect(() => {
    if (!isOpen) return;

    if (mode === 'add') {
      setHomeTeamId(teams[0]?.id ?? '');
      setAwayTeamId(teams[1]?.id ?? '');
      setDate('2026-12-15');
      setTime('19:00');
      setReferee('');
      setAlreadyFinished(false);
      setHomeScore('0');
      setAwayScore('0');
      setError('');
      return;
    }

    if (!match) return;
    setHomeScore(match.homeScore !== null ? String(match.homeScore) : '0');
    setAwayScore(match.awayScore !== null ? String(match.awayScore) : '0');
    setHomeTeamId(match.homeTeamId);
    setAwayTeamId(match.awayTeamId);
    setDate(match.date);
    setTime(match.time);
    setReferee(match.referee);
    setAlreadyFinished(match.status === 'finished');
    setError('');
  }, [isOpen, mode, match, teams]);

  if (!isOpen) return null;
  if (mode !== 'add' && !match) return null;

  const homeTeam = teams.find((t) => t.id === (match?.homeTeamId ?? homeTeamId));
  const awayTeam = teams.find((t) => t.id === (match?.awayTeamId ?? awayTeamId));

  const handleScoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!match) return;
    const hg = Number(homeScore);
    const ag = Number(awayScore);
    if (Number.isNaN(hg) || Number.isNaN(ag) || hg < 0 || ag < 0) {
      setError('Skor harus berupa angka 0 atau lebih.');
      return;
    }
    onSaveScore(match.id, Math.floor(hg), Math.floor(ag));
    onClose();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeTeamId || !awayTeamId) {
      setError('Pilih kedua tim yang bertanding.');
      return;
    }
    if (homeTeamId === awayTeamId) {
      setError('Tim tuan rumah dan tim tamu tidak boleh sama.');
      return;
    }
    if (!date || !time) {
      setError('Tanggal dan jam pertandingan wajib diisi.');
      return;
    }
    if (!referee.trim()) {
      setError('Nama wasit yang memimpin wajib diisi.');
      return;
    }

    if (mode === 'add') {
      let parsedHome: number | null = null;
      let parsedAway: number | null = null;
      if (alreadyFinished) {
        const hg = Number(homeScore);
        const ag = Number(awayScore);
        if (Number.isNaN(hg) || Number.isNaN(ag) || hg < 0 || ag < 0) {
          setError('Skor pertandingan harus berupa angka 0 atau lebih.');
          return;
        }
        parsedHome = Math.floor(hg);
        parsedAway = Math.floor(ag);
      }

      onAddMatch({
        homeTeamId,
        awayTeamId,
        date,
        time,
        referee: referee.trim(),
        status: alreadyFinished ? 'finished' : 'scheduled',
        homeScore: parsedHome,
        awayScore: parsedAway,
      });
      onClose();
      return;
    }

    if (match) {
      onSaveEdit({
        ...match,
        homeTeamId,
        awayTeamId,
        date,
        time,
        referee: referee.trim(),
      });
      onClose();
    }
  };

  const modalTitle =
    mode === 'score'
      ? 'Input Skor Pertandingan'
      : mode === 'add'
      ? 'Tambah Jadwal Pertandingan'
      : 'Edit Jadwal Pertandingan';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-lg overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="modal-title" className="font-display text-lg font-bold text-slate-900">
            {modalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Tutup jendela"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === 'score' && match ? (
          <form onSubmit={handleScoreSubmit} className="p-6 space-y-5">
            <div className="text-xs text-slate-500 text-center">
              {match.date} · {match.time} WIB · Wasit: {match.referee}
            </div>

            <div className="grid grid-cols-11 items-center gap-3">
              <div className="col-span-5 flex flex-col items-center text-center gap-2">
                {homeTeam && <TeamCrest team={homeTeam} size="md" />}
                <span className="text-sm font-semibold text-slate-900 leading-snug">
                  {homeTeam?.name ?? 'Tim A'}
                </span>
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={homeScore}
                  onChange={(e) => setHomeScore(e.target.value)}
                  className="w-20 text-center font-mono text-2xl font-bold tabular-nums py-2 px-3 rounded-lg border border-slate-300 focus:border-emerald-600 focus:outline-none"
                  aria-label={`Skor ${homeTeam?.name ?? 'Tim Tuan Rumah'}`}
                />
              </div>

              <div className="col-span-1 text-center font-display font-bold text-slate-400 text-lg">
                :
              </div>

              <div className="col-span-5 flex flex-col items-center text-center gap-2">
                {awayTeam && <TeamCrest team={awayTeam} size="md" />}
                <span className="text-sm font-semibold text-slate-900 leading-snug">
                  {awayTeam?.name ?? 'Tim B'}
                </span>
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={awayScore}
                  onChange={(e) => setAwayScore(e.target.value)}
                  className="w-20 text-center font-mono text-2xl font-bold tabular-nums py-2 px-3 rounded-lg border border-slate-300 focus:border-emerald-600 focus:outline-none"
                  aria-label={`Skor ${awayTeam?.name ?? 'Tim Tamu'}`}
                />
              </div>
            </div>

            {error && <p className="text-xs font-medium text-red-600 text-center">{error}</p>}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              {match.status === 'finished' ? (
                <button
                  type="button"
                  onClick={() => {
                    onResetToScheduled(match.id);
                    onClose();
                  }}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  Kembalikan ke Terjadwal
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2.5">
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
                  Simpan Skor
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tim Tuan Rumah
                </label>
                <select
                  value={homeTeamId}
                  onChange={(e) => setHomeTeamId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tim Tamu
                </label>
                <select
                  value={awayTeamId}
                  onChange={(e) => setAwayTeamId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tanggal
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Jam (WIB)
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Wasit yang Memimpin
              </label>
              <input
                type="text"
                value={referee}
                onChange={(e) => setReferee(e.target.value)}
                placeholder="Contoh: Rachmat"
                maxLength={50}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-slate-500 mr-1">Pilih cepat:</span>
                {knownReferees.map((refName) => (
                  <button
                    key={refName}
                    type="button"
                    onClick={() => setReferee(refName)}
                    className={`px-2 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      referee === refName
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {refName}
                  </button>
                ))}
              </div>
            </div>

            {mode === 'add' && (
              <div className="pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={alreadyFinished}
                    onChange={(e) => setAlreadyFinished(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  <span className="text-xs font-medium text-slate-700">
                    Pertandingan sudah selesai (langsung isi skor)
                  </span>
                </label>

                {alreadyFinished && (
                  <div className="mt-3 grid grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Skor {homeTeam?.name ?? 'Tim Tuan Rumah'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={99}
                        value={homeScore}
                        onChange={(e) => setHomeScore(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-base font-bold tabular-nums text-slate-900 focus:border-emerald-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Skor {awayTeam?.name ?? 'Tim Tamu'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={99}
                        value={awayScore}
                        onChange={(e) => setAwayScore(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-base font-bold tabular-nums text-slate-900 focus:border-emerald-600 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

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
                {mode === 'add' ? 'Simpan Jadwal' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

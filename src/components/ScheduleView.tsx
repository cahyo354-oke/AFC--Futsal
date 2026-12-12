import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Plus,
  RotateCcw,
  Trash2,
  Users,
  Wand2,
} from 'lucide-react';
import type { CategoryId, Match, Team } from '../types/futsal';
import { formatIndonesianDate, sortMatchesChronologically } from '../utils/tournament';
import { TeamCrest } from './TeamCrest';

interface ScheduleViewProps {
  category: CategoryId;
  canEdit: boolean;
  tournamentName: string;
  teams: Team[];
  matches: Match[];
  onOpenScoreModal: (match: Match) => void;
  onOpenEditModal: (match: Match) => void;
  onDeleteMatch: (matchId: string) => void;
  onOpenTeamsModal: () => void;
  onOpenAddModal: () => void;
  onGenerateRoundRobin: () => void;
  onResetSampleData: () => void;
}

type MatchFilter = 'all' | 'scheduled' | 'finished';

export function ScheduleView({
  category,
  canEdit,
  tournamentName,
  teams,
  matches,
  onOpenScoreModal,
  onOpenEditModal,
  onDeleteMatch,
  onOpenTeamsModal,
  onOpenAddModal,
  onGenerateRoundRobin,
  onResetSampleData,
}: ScheduleViewProps) {
  const [filter, setFilter] = useState<MatchFilter>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'generate' | 'reset' | null>(null);
  const [bannerError, setBannerError] = useState(false);

  const orderedMatches = sortMatchesChronologically(matches);
  const filteredMatches = orderedMatches.filter((m) => {
    if (filter === 'all') return true;
    return m.status === filter;
  });

  const finishedCount = matches.filter((m) => m.status === 'finished').length;
  const scheduledCount = matches.filter((m) => m.status === 'scheduled').length;

  const teamMap = new Map(teams.map((t) => [t.id, t]));

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900">
        {!bannerError ? (
          <img
            src="/src/assets/images/futsal_pitch_banner_1797056070627.jpg"
            alt="Lapangan futsal indoor turnamen semi kompetisi"
            referrerPolicy="no-referrer"
            onError={() => setBannerError(true)}
            className="w-full h-56 sm:h-64 object-cover object-center"
          />
        ) : (
          <div className="w-full h-56 sm:h-64 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950" />
        )}

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/70 to-slate-950/35 flex flex-col justify-end p-6 sm:p-8">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-white max-w-2xl leading-tight">
            {tournamentName === 'AL-IRSYAD FUN COMPETITION - FUTSAL SENIOR' ||
            tournamentName === 'AL-IRSYAD FUN COMPETITION - FUTSAL JUNIOR' ||
            tournamentName === 'AL-IRSYAD FUN COMPETITION - FUTSAL' ? (
              <>
                <span className="block">AL-IRSYAD FUN COMPETITION</span>
                <span className="block text-emerald-300">
                  {category === 'senior' ? 'FUTSAL SENIOR' : 'FUTSAL JUNIOR'}
                </span>
              </>
            ) : (
              tournamentName
            )}
          </h1>
        </div>
      </section>

      {/* Summary Metrics Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Tim Peserta</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {teams.length}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Format saling bertemu</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Total Pertandingan</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {matches.length}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Jadwal terdaftar</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Sudah Selesai</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700">
            {finishedCount}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Skor masuk klasemen</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Akan Datang</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-700">
            {scheduledCount}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Menunggu dimainkan</div>
        </div>
      </section>

      {/* Toolbar & Actions */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Daftar Jadwal Pertandingan
          </h2>
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua ({matches.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('scheduled')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'scheduled'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Akan Datang ({scheduledCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('finished')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'finished'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Selesai ({finishedCount})
            </button>
          </div>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tambah Jadwal</span>
            </button>

            <button
              type="button"
              onClick={onOpenTeamsModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Atur 4 Tim</span>
            </button>

            {confirmAction === 'generate' ? (
              <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                <span className="text-xs font-medium text-amber-900">Ganti dengan 6 jadwal baru?</span>
                <button
                  type="button"
                  onClick={() => {
                    onGenerateRoundRobin();
                    setConfirmAction(null);
                  }}
                  className="px-2 py-1 text-xs font-semibold text-white bg-amber-600 rounded hover:bg-amber-700 cursor-pointer"
                >
                  Ya
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="px-2 py-1 text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmAction('generate')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Buat 6 Jadwal Otomatis</span>
              </button>
            )}

            {confirmAction === 'reset' ? (
              <div className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-1.5">
                <span className="text-xs font-medium text-slate-800">Kembalikan data contoh?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetSampleData();
                    setConfirmAction(null);
                  }}
                  className="px-2 py-1 text-xs font-semibold text-white bg-slate-800 rounded hover:bg-slate-900 cursor-pointer"
                >
                  Ya
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmAction('reset')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Contoh</span>
              </button>
            )}
          </div>
        )}
      </section>

      {/* Match List */}
      {filteredMatches.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-4">
          <Calendar className="w-10 h-10 text-slate-400 mx-auto" aria-hidden="true" />
          <div className="space-y-1">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Belum ada jadwal pertandingan pada filter ini
            </h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              {canEdit
                ? 'Tambahkan pertandingan baru langsung lewat tombol Tambah Jadwal atau buat 6 jadwal semi kompetisi secara otomatis untuk 4 tim.'
                : 'Belum ada jadwal pertandingan yang tersedia untuk kategori ini.'}
            </p>
          </div>
          {canEdit && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Tambah Jadwal Baru</span>
              </button>
              <button
                type="button"
                onClick={onGenerateRoundRobin}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Wand2 className="w-4 h-4" aria-hidden="true" />
                <span>Buat 6 Jadwal Otomatis</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMatches.map((match) => {
            const home = teamMap.get(match.homeTeamId);
            const away = teamMap.get(match.awayTeamId);
            const isFinished = match.status === 'finished';

            return (
              <article
                key={match.id}
                className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 transition-colors hover:border-slate-300"
              >
                {/* Unboxed metadata top line */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 text-xs text-slate-500">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular-nums">{formatIndonesianDate(match.date)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{match.time} WIB</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-700">
                      Wasit: <strong className="font-semibold text-slate-900">{match.referee}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 font-medium">
                    {isFinished ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Selesai</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-700">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Terjadwal</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Matchup & Controls */}
                <div className="pt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex-1 grid grid-cols-11 items-center gap-2 sm:gap-4">
                    {/* Home team */}
                    <div className="col-span-4 flex items-center justify-end gap-2.5 sm:gap-3 text-right">
                      <span className="font-display font-semibold text-sm sm:text-base text-slate-900 truncate">
                        {home?.name ?? 'Tim Tuan Rumah'}
                      </span>
                      {home && <TeamCrest team={home} size="md" />}
                    </div>

                    {/* Score / VS */}
                    <div className="col-span-3 flex items-center justify-center">
                      {isFinished && match.homeScore !== null && match.awayScore !== null ? (
                        <div className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 font-mono text-lg sm:text-xl font-bold tabular-nums text-slate-900">
                          <span>{match.homeScore}</span>
                          <span className="text-slate-400">:</span>
                          <span>{match.awayScore}</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-display text-xs sm:text-sm font-semibold tracking-wider text-slate-500">
                          VS
                        </div>
                      )}
                    </div>

                    {/* Away team */}
                    <div className="col-span-4 flex items-center justify-start gap-2.5 sm:gap-3 text-left">
                      {away && <TeamCrest team={away} size="md" />}
                      <span className="font-display font-semibold text-sm sm:text-base text-slate-900 truncate">
                        {away?.name ?? 'Tim Tamu'}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons (Admin Only) */}
                  {canEdit && (
                    <div className="flex items-center justify-end gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenScoreModal(match)}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isFinished
                            ? 'text-slate-700 bg-slate-100 hover:bg-slate-200'
                            : 'text-white bg-emerald-600 hover:bg-emerald-700'
                        }`}
                      >
                        {isFinished ? 'Ubah Skor' : 'Input Skor'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenEditModal(match)}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        aria-label="Edit jadwal"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      {confirmDeleteId === match.id ? (
                        <div className="inline-flex items-center gap-1 bg-red-50 border border-red-200 rounded-lg px-2 py-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteMatch(match.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-0.5 text-xs font-semibold text-white bg-red-600 rounded hover:bg-red-700 cursor-pointer"
                          >
                            Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-1.5 py-0.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(match.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          aria-label="Hapus pertandingan"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

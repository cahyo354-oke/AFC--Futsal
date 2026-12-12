import { ArrowRight, ShieldCheck, Target, Trophy } from 'lucide-react';
import type { Match, StandingRow } from '../types/futsal';
import { TeamCrest } from './TeamCrest';

interface StandingsViewProps {
  canEdit: boolean;
  tournamentName: string;
  standings: StandingRow[];
  matches: Match[];
  onNavigateToWinners: () => void;
  onNavigateToSchedule: () => void;
}

export function StandingsView({
  canEdit,
  tournamentName,
  standings,
  matches,
  onNavigateToWinners,
  onNavigateToSchedule,
}: StandingsViewProps) {
  const finishedMatches = matches.filter((m) => m.status === 'finished').length;

  const leader = standings[0];
  const topAttack = [...standings].sort((a, b) => b.goalsFor - a.goalsFor)[0];
  const bestDefense = [...standings].sort((a, b) => a.goalsAgainst - b.goalsAgainst)[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-700 mb-1">
            {tournamentName} · {finishedMatches} dari {matches.length} Pertandingan Selesai
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Klasemen Semi Kompetisi
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Peringkat dihitung otomatis berdasarkan Skor tertinggi, Selisih Gol, dan Gol Memasukkan.
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateToWinners}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Trophy className="w-4 h-4" aria-hidden="true" />
          <span>Lihat Podium Juara</span>
        </button>
      </div>

      {/* Standings Table */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th rowSpan={2} className="py-3 px-4 w-14 text-center border-r border-slate-200/70">
                  Pos
                </th>
                <th rowSpan={2} className="py-3 px-4 border-r border-slate-200/70">
                  Tim
                </th>
                <th rowSpan={2} className="py-3 px-3 text-center w-16">
                  Main
                </th>
                <th rowSpan={2} className="py-3 px-3 text-center w-20">
                  Menang
                </th>
                <th rowSpan={2} className="py-3 px-3 text-center w-16">
                  Seri
                </th>
                <th rowSpan={2} className="py-3 px-3 text-center w-16 border-r border-slate-200/70">
                  Kalah
                </th>
                <th
                  colSpan={3}
                  className="py-2 px-3 text-center border-b border-r border-slate-200/70 text-slate-700"
                >
                  Gol
                </th>
                <th rowSpan={2} className="py-3 px-4 text-center w-20 bg-emerald-50/60 text-emerald-900">
                  Skor
                </th>
              </tr>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-medium text-slate-500">
                <th className="py-2 px-3 text-center w-24">Memasukkan</th>
                <th className="py-2 px-3 text-center w-24">Kemasukan</th>
                <th className="py-2 px-3 text-center w-20 border-r border-slate-200/70">Selisih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {standings.map((row) => {
                const isTopThree = row.rank <= 3;
                const rankColor =
                  row.rank === 1
                    ? 'bg-amber-500 text-white'
                    : row.rank === 2
                    ? 'bg-slate-400 text-white'
                    : row.rank === 3
                    ? 'bg-amber-700 text-white'
                    : 'bg-slate-100 text-slate-600';

                return (
                  <tr
                    key={row.team.id}
                    className={`transition-colors hover:bg-slate-50/90 ${
                      row.rank === 1 ? 'bg-emerald-50/25' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4 text-center border-r border-slate-100">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md font-mono text-xs font-bold tabular-nums ${rankColor}`}
                      >
                        {row.rank}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 border-r border-slate-100">
                      <div className="flex items-center gap-3">
                        <TeamCrest team={row.team} size="sm" />
                        <div>
                          <div className="font-display font-semibold text-sm text-slate-900">
                            {row.team.name}
                          </div>
                          {isTopThree && (
                            <div className="text-[11px] text-slate-500">
                              {row.rank === 1
                                ? 'Kandidat Juara 1'
                                : row.rank === 2
                                ? 'Posisi Juara 2'
                                : 'Posisi Juara 3'}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-sm tabular-nums text-slate-700">
                      {row.played}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-sm tabular-nums font-medium text-emerald-700">
                      {row.won}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-sm tabular-nums text-slate-600">
                      {row.drawn}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-sm tabular-nums text-red-600 border-r border-slate-100">
                      {row.lost}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-sm tabular-nums text-slate-800">
                      {row.goalsFor}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-sm tabular-nums text-slate-600">
                      {row.goalsAgainst}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-sm tabular-nums font-medium border-r border-slate-100 text-slate-800">
                      {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-base font-bold tabular-nums bg-emerald-50/40 text-emerald-900">
                      {row.points}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
          <div>
            Aturan Poin: Menang = <strong className="font-semibold text-slate-900">3 Skor</strong> · Seri ={' '}
            <strong className="font-semibold text-slate-900">1 Skor</strong> · Kalah ={' '}
            <strong className="font-semibold text-slate-900">0 Skor</strong>
          </div>
          <button
            type="button"
            onClick={onNavigateToSchedule}
            className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
          >
            <span>
              {canEdit ? 'Perbarui skor di halaman Jadwal' : 'Lihat jadwal pertandingan'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Highlight Stats Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500">Pemuncak Klasemen</div>
            <div className="font-display text-base font-bold text-slate-900 truncate mt-0.5">
              {leader?.team.name ?? '-'}
            </div>
            <div className="text-xs text-slate-600 mt-1 tabular-nums">
              {leader ? `${leader.points} Skor · ${leader.won} Menang` : 'Belum ada data'}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
            <Target className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500">Tim Tersubur</div>
            <div className="font-display text-base font-bold text-slate-900 truncate mt-0.5">
              {topAttack?.team.name ?? '-'}
            </div>
            <div className="text-xs text-slate-600 mt-1 tabular-nums">
              {topAttack ? `${topAttack.goalsFor} Gol Memasukkan` : 'Belum ada data'}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500">Pertahanan Terbaik</div>
            <div className="font-display text-base font-bold text-slate-900 truncate mt-0.5">
              {bestDefense?.team.name ?? '-'}
            </div>
            <div className="text-xs text-slate-600 mt-1 tabular-nums">
              {bestDefense ? `${bestDefense.goalsAgainst} Gol Kemasukan` : 'Belum ada data'}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

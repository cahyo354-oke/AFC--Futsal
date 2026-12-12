import { useState } from 'react';
import { Award, Crown, Medal, Shield, Target, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import type { Match, StandingRow } from '../types/futsal';
import { TeamCrest } from './TeamCrest';

interface ChampionsViewProps {
  canEdit: boolean;
  tournamentName: string;
  standings: StandingRow[];
  matches: Match[];
  onNavigateToStandings: () => void;
  onNavigateToSchedule: () => void;
}

export function ChampionsView({
  canEdit,
  tournamentName,
  standings,
  matches,
  onNavigateToStandings,
  onNavigateToSchedule,
}: ChampionsViewProps) {
  const [trophyImgError, setTrophyImgError] = useState(false);

  const first = standings[0];
  const second = standings[1];
  const third = standings[2];
  const fourth = standings[3];

  const finishedMatches = matches.filter((m) => m.status === 'finished');
  const allFinished = matches.length > 0 && finishedMatches.length === matches.length;
  const totalGoals = finishedMatches.reduce(
    (sum, m) => sum + (m.homeScore ?? 0) + (m.awayScore ?? 0),
    0
  );

  const podiumItems = [
    {
      place: 2,
      row: second,
      label: 'Juara 2',
      subLabel: 'Runner-Up',
      desktopOrder: 'md:order-1',
      cardHeight: 'md:mt-10',
      borderClass: 'border-slate-300',
      accentBg: 'bg-slate-100',
      accentText: 'text-slate-700',
      pedestalBg: 'bg-slate-200 text-slate-800',
      Icon: Medal,
    },
    {
      place: 1,
      row: first,
      label: 'Juara 1',
      subLabel: 'Kampiun Turnamen',
      desktopOrder: 'md:order-2',
      cardHeight: 'md:mt-0',
      borderClass: 'border-amber-400 ring-1 ring-amber-200',
      accentBg: 'bg-amber-50',
      accentText: 'text-amber-700',
      pedestalBg: 'bg-amber-500 text-white',
      Icon: Crown,
    },
    {
      place: 3,
      row: third,
      label: 'Juara 3',
      subLabel: 'Peringkat Ketiga',
      desktopOrder: 'md:order-3',
      cardHeight: 'md:mt-16',
      borderClass: 'border-amber-700/30',
      accentBg: 'bg-orange-50',
      accentText: 'text-amber-800',
      pedestalBg: 'bg-amber-700 text-white',
      Icon: Award,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Editorial Championship Header */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 leading-tight">
              <span className="block">PODIUM JUARA</span>
              <span className="block text-emerald-700 mt-1">{tournamentName}</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onNavigateToStandings}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              Lihat Klasemen Lengkap
            </button>
            {canEdit && !allFinished && (
              <button
                type="button"
                onClick={onNavigateToSchedule}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Lengkapi Skor Pertandingan
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-900 min-h-[220px] relative">
          {!trophyImgError ? (
            <img
              src="/src/assets/images/futsal_trophy_showcase_1797056071934.jpg"
              alt="Trofi juara turnamen futsal dan bola futsal"
              referrerPolicy="no-referrer"
              onError={() => setTrophyImgError(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full min-h-[220px] bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-950 flex flex-col items-center justify-center p-6 text-center">
              <Trophy className="w-12 h-12 text-amber-400 mb-2" aria-hidden="true" />
              <span className="font-display text-sm font-semibold text-white">
                Piala Turnamen Futsal
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Podium Stage: Juara 2 (Left), Juara 1 (Center Elevated), Juara 3 (Right) */}
      <section aria-label="Podium Juara 1, 2, 3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {podiumItems.map((item, idx) => {
            const { row, Icon } = item;
            if (!row) return null;

            return (
              <motion.article
                key={item.place}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className={`${item.desktopOrder} ${item.cardHeight} bg-white rounded-2xl border ${item.borderClass} flex flex-col justify-between overflow-hidden`}
              >
                <div className="p-6 space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className={`text-xs font-semibold ${item.accentText}`}>
                        {item.subLabel}
                      </div>
                      <h2 className="font-display text-2xl font-bold text-slate-900">
                        {item.label}
                      </h2>
                    </div>
                    <div
                      className={`h-11 w-11 rounded-xl ${item.accentBg} ${item.accentText} flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 py-2">
                    <TeamCrest team={row.team} size="lg" />
                    <div className="min-w-0">
                      <div className="font-display text-xl font-bold text-slate-900 truncate">
                        {row.team.name}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {row.played} Main · {row.won}M {row.drawn}S {row.lost}K
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
                    <div>
                      <div className="text-[11px] text-slate-500">Skor</div>
                      <div className="font-mono text-lg font-bold tabular-nums text-emerald-700">
                        {row.points}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">Gol</div>
                      <div className="font-mono text-lg font-bold tabular-nums text-slate-900">
                        {row.goalsFor}:{row.goalsAgainst}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">Selisih</div>
                      <div className="font-mono text-lg font-bold tabular-nums text-slate-900">
                        {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Podium Pedestal Base */}
                <div
                  className={`px-6 py-3 ${item.pedestalBg} flex items-center justify-between text-xs font-semibold`}
                >
                  <span>Peringkat #{item.place}</span>
                  <span className="font-mono tabular-nums">{row.points} Poin</span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* 4th Place & Tournament Totals */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {fourth && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <TeamCrest team={fourth.team} size="md" />
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-500">Peringkat 4 · Apresiasi Peserta</div>
                <div className="font-display text-base font-bold text-slate-900 truncate">
                  {fourth.team.name}
                </div>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono text-base font-bold tabular-nums text-slate-900">
                {fourth.points} Skor
              </div>
              <div className="text-xs text-slate-500 tabular-nums">
                {fourth.goalsFor}:{fourth.goalsAgainst} Gol
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
            <Target className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Total Gol Turnamen</div>
            <div className="font-mono text-xl font-bold tabular-nums text-slate-900">
              {totalGoals} Gol
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              {finishedMatches.length > 0
                ? `Rata-rata ${(totalGoals / finishedMatches.length).toFixed(1)} gol per laga`
                : 'Menunggu pertandingan selesai'}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Status Turnamen</div>
            <div className="font-display text-base font-bold text-slate-900">
              {allFinished ? 'Turnamen Selesai' : 'Sedang Berlangsung'}
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              {finishedMatches.length} selesai · {matches.length - finishedMatches.length} tersisa
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

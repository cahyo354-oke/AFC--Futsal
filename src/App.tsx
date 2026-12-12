import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { ChampionsView } from './components/ChampionsView';
import { ScheduleView } from './components/ScheduleView';
import { ScoreModal } from './components/ScoreModal';
import { StandingsView } from './components/StandingsView';
import { TeamsModal } from './components/TeamsModal';
import { TopBar } from './components/TopBar';
import {
  fetchTournamentRow,
  subscribeToTournamentChanges,
  upsertTournamentRow,
} from './lib/supabase';
import type { Match, PageTab, Team, TournamentState } from './types/futsal';
import {
  INITIAL_TOURNAMENT_STATE,
  calculateStandings,
  generateSemiKompetisiMatches,
  normalizeTournamentState,
} from './utils/tournament';

export default function App() {
  const [state, setState] = useState<TournamentState>(INITIAL_TOURNAMENT_STATE);
  const stateRef = useRef<TournamentState>(INITIAL_TOURNAMENT_STATE);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());

  const [activeTab, setActiveTab] = useState<PageTab>('jadwal');
  const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
  const [modalMatch, setModalMatch] = useState<Match | null>(null);
  const [modalMode, setModalMode] = useState<'score' | 'edit' | 'add'>('score');
  const [isTeamsModalOpen, setIsTeamsModalOpen] = useState(false);

  const applyRemotePayload = useCallback((rawPayload: unknown) => {
    const normalized = normalizeTournamentState(rawPayload);
    if (!normalized) return;

    const currentSerialized = JSON.stringify(stateRef.current);
    const incomingSerialized = JSON.stringify(normalized);
    if (currentSerialized === incomingSerialized) return;

    stateRef.current = normalized;
    setState(normalized);
  }, []);

  const syncFromSupabase = useCallback(
    async (seedIfMissing: boolean) => {
      const { payload, exists, error } = await fetchTournamentRow();
      if (error) {
        setSyncError(`Gagal terhubung ke Supabase: ${error}`);
        setIsLoading(false);
        return;
      }

      if (!exists || payload === null) {
        if (seedIfMissing) {
          const { error: seedError } = await upsertTournamentRow(INITIAL_TOURNAMENT_STATE);
          if (seedError) {
            setSyncError(`Gagal menginisialisasi data awal di Supabase: ${seedError}`);
            setIsLoading(false);
            return;
          }
        }
        stateRef.current = INITIAL_TOURNAMENT_STATE;
        setState(INITIAL_TOURNAMENT_STATE);
        setSyncError(null);
        setIsLoading(false);
        return;
      }

      const normalized = normalizeTournamentState(payload);
      if (normalized) {
        if (JSON.stringify(stateRef.current) !== JSON.stringify(normalized)) {
          stateRef.current = normalized;
          setState(normalized);
        }
        setSyncError(null);
      } else if (seedIfMissing) {
        const { error: repairError } = await upsertTournamentRow(INITIAL_TOURNAMENT_STATE);
        if (repairError) {
          setSyncError(`Data Supabase tidak sesuai format: ${repairError}`);
        } else {
          stateRef.current = INITIAL_TOURNAMENT_STATE;
          setState(INITIAL_TOURNAMENT_STATE);
          setSyncError(null);
        }
      }
      setIsLoading(false);
    },
    []
  );

  useEffect(() => {
    let active = true;

    void syncFromSupabase(true);

    const unsubscribe = subscribeToTournamentChanges(
      (remotePayload) => {
        if (!active) return;
        setSyncError(null);
        applyRemotePayload(remotePayload);
      },
      () => {
        if (!active) return;
        void syncFromSupabase(false);
      }
    );

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void syncFromSupabase(false);
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [applyRemotePayload, syncFromSupabase]);

  const updateAndSync = useCallback((updater: (prev: TournamentState) => TournamentState) => {
    const nextState = updater(stateRef.current);
    stateRef.current = nextState;
    setState(nextState);

    writeQueueRef.current = writeQueueRef.current.then(async () => {
      const { error } = await upsertTournamentRow(nextState);
      if (error) {
        setSyncError(`Perubahan gagal tersimpan ke Supabase: ${error}`);
      } else {
        setSyncError(null);
      }
    });
  }, []);

  const standings = useMemo(
    () => calculateStandings(state.teams, state.matches),
    [state.teams, state.matches]
  );

  const openAddMatchModal = () => {
    setModalMatch(null);
    setModalMode('add');
    setIsMatchModalOpen(true);
  };

  const handleAddMatch = (newMatch: Omit<Match, 'id'>) => {
    const created: Match = {
      ...newMatch,
      id: `match-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    updateAndSync((prev) => ({
      ...prev,
      matches: [...prev.matches, created],
    }));
    setActiveTab('jadwal');
  };

  const handleSaveScore = (matchId: string, homeScore: number, awayScore: number) => {
    updateAndSync((prev) => ({
      ...prev,
      matches: prev.matches.map((m) =>
        m.id === matchId
          ? {
              ...m,
              homeScore,
              awayScore,
              status: 'finished',
            }
          : m
      ),
    }));
  };

  const handleResetToScheduled = (matchId: string) => {
    updateAndSync((prev) => ({
      ...prev,
      matches: prev.matches.map((m) =>
        m.id === matchId
          ? {
              ...m,
              homeScore: null,
              awayScore: null,
              status: 'scheduled',
            }
          : m
      ),
    }));
  };

  const handleSaveEditMatch = (updated: Match) => {
    updateAndSync((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => (m.id === updated.id ? updated : m)),
    }));
  };

  const handleDeleteMatch = (matchId: string) => {
    updateAndSync((prev) => ({
      ...prev,
      matches: prev.matches.filter((m) => m.id !== matchId),
    }));
  };

  const handleSaveTeams = (tournamentName: string, updatedTeams: Team[]) => {
    updateAndSync((prev) => ({
      ...prev,
      tournamentName,
      teams: updatedTeams,
    }));
  };

  const handleGenerateRoundRobin = () => {
    updateAndSync((prev) => ({
      ...prev,
      matches: generateSemiKompetisiMatches(prev.teams),
    }));
    setActiveTab('jadwal');
  };

  const handleResetSampleData = () => {
    updateAndSync(() => INITIAL_TOURNAMENT_STATE);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <TopBar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenAddModal={openAddMatchModal}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
          {syncError && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-red-800"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{syncError}</span>
              </div>
              <button
                type="button"
                onClick={() => void syncFromSupabase(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-800 bg-white border border-red-200 rounded-lg hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Muat Ulang</span>
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="space-y-6" aria-label="Memuat data turnamen">
              <div className="h-56 sm:h-64 rounded-2xl bg-slate-200/80 border border-slate-200" />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="h-24 rounded-xl bg-white border border-slate-200" />
                <div className="h-24 rounded-xl bg-white border border-slate-200" />
                <div className="h-24 rounded-xl bg-white border border-slate-200" />
                <div className="h-24 rounded-xl bg-white border border-slate-200" />
              </div>
              <div className="space-y-3">
                <div className="h-28 rounded-xl bg-white border border-slate-200" />
                <div className="h-28 rounded-xl bg-white border border-slate-200" />
                <div className="h-28 rounded-xl bg-white border border-slate-200" />
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'jadwal' && (
                <ScheduleView
                  tournamentName={state.tournamentName}
                  teams={state.teams}
                  matches={state.matches}
                  onOpenScoreModal={(match) => {
                    setModalMatch(match);
                    setModalMode('score');
                    setIsMatchModalOpen(true);
                  }}
                  onOpenEditModal={(match) => {
                    setModalMatch(match);
                    setModalMode('edit');
                    setIsMatchModalOpen(true);
                  }}
                  onDeleteMatch={handleDeleteMatch}
                  onOpenTeamsModal={() => setIsTeamsModalOpen(true)}
                  onOpenAddModal={openAddMatchModal}
                  onGenerateRoundRobin={handleGenerateRoundRobin}
                  onResetSampleData={handleResetSampleData}
                />
              )}

              {activeTab === 'klasemen' && (
                <StandingsView
                  tournamentName={state.tournamentName}
                  standings={standings}
                  matches={state.matches}
                  onNavigateToWinners={() => setActiveTab('juara')}
                  onNavigateToSchedule={() => setActiveTab('jadwal')}
                />
              )}

              {activeTab === 'juara' && (
                <ChampionsView
                  tournamentName={state.tournamentName}
                  standings={standings}
                  matches={state.matches}
                  onNavigateToStandings={() => setActiveTab('klasemen')}
                  onNavigateToSchedule={() => setActiveTab('jadwal')}
                />
              )}
            </>
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white mt-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div>AFC - Futsal · Turnamen Futsal 4 Tim Semi Kompetisi</div>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setActiveTab('jadwal')}
                className="hover:text-slate-900 transition-colors cursor-pointer"
              >
                Jadwal
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('klasemen')}
                className="hover:text-slate-900 transition-colors cursor-pointer"
              >
                Klasemen
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('juara')}
                className="hover:text-slate-900 transition-colors cursor-pointer"
              >
                Juara
              </button>
            </div>
          </div>
        </footer>

        <ScoreModal
          isOpen={isMatchModalOpen}
          match={modalMatch}
          teams={state.teams}
          allMatches={state.matches}
          mode={modalMode}
          onClose={() => {
            setIsMatchModalOpen(false);
            setModalMatch(null);
          }}
          onSaveScore={handleSaveScore}
          onResetToScheduled={handleResetToScheduled}
          onSaveEdit={handleSaveEditMatch}
          onAddMatch={handleAddMatch}
        />

        <TeamsModal
          isOpen={isTeamsModalOpen}
          tournamentName={state.tournamentName}
          teams={state.teams}
          onClose={() => setIsTeamsModalOpen(false)}
          onSave={handleSaveTeams}
        />
      </div>
    </MotionConfig>
  );
}

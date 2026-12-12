import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { ChampionsView } from './components/ChampionsView';
import { LoginModal } from './components/LoginModal';
import { ScheduleView } from './components/ScheduleView';
import { ScoreModal } from './components/ScoreModal';
import { StandingsView } from './components/StandingsView';
import { TeamsModal } from './components/TeamsModal';
import { TopBar } from './components/TopBar';
import {
  fetchTournamentRow,
  subscribeToCategoryChanges,
  upsertTournamentRow,
} from './lib/supabase';
import type { AdminRole, CategoryId, Match, PageTab, Team, TournamentState } from './types/futsal';
import {
  INITIAL_STATE_BY_CATEGORY,
  calculateStandings,
  generateSemiKompetisiMatches,
  normalizeTournamentState,
} from './utils/tournament';

function canEditCategory(role: AdminRole | null, category: CategoryId): boolean {
  if (!role) return false;
  if (role === 'super') return true;
  return role === category;
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('senior');
  const [activeTab, setActiveTab] = useState<PageTab>('jadwal');
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const adminRoleRef = useRef<AdminRole | null>(null);

  const [states, setStates] = useState<Record<CategoryId, TournamentState>>(
    INITIAL_STATE_BY_CATEGORY
  );
  const statesRef = useRef<Record<CategoryId, TournamentState>>(INITIAL_STATE_BY_CATEGORY);

  const [loadingByCategory, setLoadingByCategory] = useState<Record<CategoryId, boolean>>({
    senior: true,
    junior: true,
  });
  const [syncError, setSyncError] = useState<string | null>(null);
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
  const [modalMatch, setModalMatch] = useState<Match | null>(null);
  const [modalMode, setModalMode] = useState<'score' | 'edit' | 'add'>('score');
  const [isTeamsModalOpen, setIsTeamsModalOpen] = useState(false);

  const currentState = states[activeCategory];
  const canEdit = canEditCategory(adminRole, activeCategory);
  const isLoading = loadingByCategory[activeCategory];

  const applyRemotePayload = useCallback((category: CategoryId, rawPayload: unknown) => {
    const normalized = normalizeTournamentState(rawPayload, category);
    if (!normalized) return;

    const currentSerialized = JSON.stringify(statesRef.current[category]);
    const incomingSerialized = JSON.stringify(normalized);
    if (currentSerialized === incomingSerialized) return;

    const nextAll = { ...statesRef.current, [category]: normalized };
    statesRef.current = nextAll;
    setStates(nextAll);
  }, []);

  const syncCategoryFromSupabase = useCallback(async (category: CategoryId) => {
    const { payload, exists, error } = await fetchTournamentRow(category);
    if (error) {
      setSyncError(`Gagal memuat data dari Supabase: ${error}`);
      setLoadingByCategory((prev) => ({ ...prev, [category]: false }));
      return;
    }

    if (exists && payload !== null) {
      const normalized = normalizeTournamentState(payload, category);
      if (normalized && JSON.stringify(statesRef.current[category]) !== JSON.stringify(normalized)) {
        const nextAll = { ...statesRef.current, [category]: normalized };
        statesRef.current = nextAll;
        setStates(nextAll);
      }
    }

    setSyncError(null);
    setLoadingByCategory((prev) => ({ ...prev, [category]: false }));
  }, []);

  const syncAllCategories = useCallback(async () => {
    await Promise.all([
      syncCategoryFromSupabase('senior'),
      syncCategoryFromSupabase('junior'),
    ]);
  }, [syncCategoryFromSupabase]);

  useEffect(() => {
    let active = true;

    void syncAllCategories();

    const unsubSenior = subscribeToCategoryChanges(
      'senior',
      (remotePayload) => {
        if (!active) return;
        setSyncError(null);
        applyRemotePayload('senior', remotePayload);
      },
      () => {
        if (!active) return;
        void syncCategoryFromSupabase('senior');
      }
    );

    const unsubJunior = subscribeToCategoryChanges(
      'junior',
      (remotePayload) => {
        if (!active) return;
        setSyncError(null);
        applyRemotePayload('junior', remotePayload);
      },
      () => {
        if (!active) return;
        void syncCategoryFromSupabase('junior');
      }
    );

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void syncAllCategories();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      active = false;
      unsubSenior();
      unsubJunior();
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [applyRemotePayload, syncAllCategories, syncCategoryFromSupabase]);

  const updateAndSync = useCallback(
    (category: CategoryId, updater: (prev: TournamentState) => TournamentState) => {
      if (!canEditCategory(adminRoleRef.current, category)) {
        return;
      }

      const nextCategoryState = updater(statesRef.current[category]);
      const nextAll = { ...statesRef.current, [category]: nextCategoryState };
      statesRef.current = nextAll;
      setStates(nextAll);

      writeQueueRef.current = writeQueueRef.current.then(async () => {
        const { error } = await upsertTournamentRow(category, nextCategoryState);
        if (error) {
          setSyncError(`Perubahan gagal tersimpan ke Supabase: ${error}`);
        } else {
          setSyncError(null);
        }
      });
    },
    []
  );

  const standings = useMemo(
    () => calculateStandings(currentState.teams, currentState.matches),
    [currentState.teams, currentState.matches]
  );

  const handleLoginSuccess = (role: AdminRole) => {
    adminRoleRef.current = role;
    setAdminRole(role);
    if (role === 'senior' || role === 'junior') {
      setActiveCategory(role);
    }
  };

  const handleLogout = () => {
    adminRoleRef.current = null;
    setAdminRole(null);
    setIsMatchModalOpen(false);
    setIsTeamsModalOpen(false);
    setModalMatch(null);
  };

  const handleSelectCategory = (category: CategoryId) => {
    setActiveCategory(category);
    setIsMatchModalOpen(false);
    setIsTeamsModalOpen(false);
    setModalMatch(null);
  };

  const openAddMatchModal = () => {
    if (!canEdit) return;
    setModalMatch(null);
    setModalMode('add');
    setIsMatchModalOpen(true);
  };

  const handleAddMatch = (newMatch: Omit<Match, 'id'>) => {
    const created: Match = {
      ...newMatch,
      id: `match-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    updateAndSync(activeCategory, (prev) => ({
      ...prev,
      matches: [...prev.matches, created],
    }));
    setActiveTab('jadwal');
  };

  const handleSaveScore = (matchId: string, homeScore: number, awayScore: number) => {
    updateAndSync(activeCategory, (prev) => ({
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
    updateAndSync(activeCategory, (prev) => ({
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
    updateAndSync(activeCategory, (prev) => ({
      ...prev,
      matches: prev.matches.map((m) => (m.id === updated.id ? updated : m)),
    }));
  };

  const handleDeleteMatch = (matchId: string) => {
    updateAndSync(activeCategory, (prev) => ({
      ...prev,
      matches: prev.matches.filter((m) => m.id !== matchId),
    }));
  };

  const handleSaveTeams = (tournamentName: string, updatedTeams: Team[]) => {
    updateAndSync(activeCategory, (prev) => ({
      ...prev,
      tournamentName,
      teams: updatedTeams,
    }));
  };

  const handleGenerateRoundRobin = () => {
    updateAndSync(activeCategory, (prev) => ({
      ...prev,
      matches: generateSemiKompetisiMatches(prev.teams),
    }));
    setActiveTab('jadwal');
  };

  const handleResetSampleData = () => {
    updateAndSync(activeCategory, () => INITIAL_STATE_BY_CATEGORY[activeCategory]);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <TopBar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          adminRole={adminRole}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {/* Category Switcher Bar */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg self-start">
              <button
                type="button"
                onClick={() => handleSelectCategory('senior')}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === 'senior'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Futsal Senior
              </button>
              <button
                type="button"
                onClick={() => handleSelectCategory('junior')}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === 'junior'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Futsal Junior
              </button>
            </div>

            <div className="text-xs text-slate-500">
              {canEdit
                ? `Mode Admin aktif untuk kategori ${activeCategory === 'senior' ? 'Futsal Senior' : 'Futsal Junior'}`
                : adminRole
                ? `Mode Lihat · Akses edit Anda hanya untuk ${adminRole === 'senior' ? 'Futsal Senior' : 'Futsal Junior'}`
                : 'Mode Penonton'}
            </div>
          </div>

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
                onClick={() => void syncCategoryFromSupabase(activeCategory)}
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
                  category={activeCategory}
                  canEdit={canEdit}
                  tournamentName={currentState.tournamentName}
                  teams={currentState.teams}
                  matches={currentState.matches}
                  onOpenScoreModal={(match) => {
                    if (!canEdit) return;
                    setModalMatch(match);
                    setModalMode('score');
                    setIsMatchModalOpen(true);
                  }}
                  onOpenEditModal={(match) => {
                    if (!canEdit) return;
                    setModalMatch(match);
                    setModalMode('edit');
                    setIsMatchModalOpen(true);
                  }}
                  onDeleteMatch={handleDeleteMatch}
                  onOpenTeamsModal={() => {
                    if (!canEdit) return;
                    setIsTeamsModalOpen(true);
                  }}
                  onOpenAddModal={openAddMatchModal}
                  onGenerateRoundRobin={handleGenerateRoundRobin}
                  onResetSampleData={handleResetSampleData}
                />
              )}

              {activeTab === 'klasemen' && (
                <StandingsView
                  canEdit={canEdit}
                  tournamentName={currentState.tournamentName}
                  standings={standings}
                  matches={currentState.matches}
                  onNavigateToWinners={() => setActiveTab('juara')}
                  onNavigateToSchedule={() => setActiveTab('jadwal')}
                />
              )}

              {activeTab === 'juara' && (
                <ChampionsView
                  canEdit={canEdit}
                  tournamentName={currentState.tournamentName}
                  standings={standings}
                  matches={currentState.matches}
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

        <LoginModal
          isOpen={isLoginModalOpen}
          initialRole={activeCategory}
          onClose={() => setIsLoginModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />

        {canEdit && (
          <>
            <ScoreModal
              isOpen={isMatchModalOpen}
              match={modalMatch}
              teams={currentState.teams}
              allMatches={currentState.matches}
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
              tournamentName={currentState.tournamentName}
              teams={currentState.teams}
              onClose={() => setIsTeamsModalOpen(false)}
              onSave={handleSaveTeams}
            />
          </>
        )}
      </div>
    </MotionConfig>
  );
}

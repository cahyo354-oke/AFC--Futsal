import { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ChampionsView } from './components/ChampionsView';
import { ScheduleView } from './components/ScheduleView';
import { ScoreModal } from './components/ScoreModal';
import { StandingsView } from './components/StandingsView';
import { TeamsModal } from './components/TeamsModal';
import { TopBar } from './components/TopBar';
import type { Match, PageTab, Team, TournamentState } from './types/futsal';
import {
  INITIAL_TOURNAMENT_STATE,
  calculateStandings,
  generateSemiKompetisiMatches,
  loadTournamentState,
  saveTournamentState,
} from './utils/tournament';

export default function App() {
  const [state, setState] = useState<TournamentState>(() => loadTournamentState());
  const [activeTab, setActiveTab] = useState<PageTab>('jadwal');

  const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
  const [modalMatch, setModalMatch] = useState<Match | null>(null);
  const [modalMode, setModalMode] = useState<'score' | 'edit' | 'add'>('score');
  const [isTeamsModalOpen, setIsTeamsModalOpen] = useState(false);

  useEffect(() => {
    saveTournamentState(state);
  }, [state]);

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
    setState((prev) => ({
      ...prev,
      matches: [...prev.matches, created],
    }));
    setActiveTab('jadwal');
  };

  const handleSaveScore = (matchId: string, homeScore: number, awayScore: number) => {
    setState((prev) => ({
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
    setState((prev) => ({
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
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => (m.id === updated.id ? updated : m)),
    }));
  };

  const handleDeleteMatch = (matchId: string) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.filter((m) => m.id !== matchId),
    }));
  };

  const handleSaveTeams = (tournamentName: string, updatedTeams: Team[]) => {
    setState((prev) => ({
      ...prev,
      tournamentName,
      teams: updatedTeams,
    }));
  };

  const handleGenerateRoundRobin = () => {
    setState((prev) => ({
      ...prev,
      matches: generateSemiKompetisiMatches(prev.teams),
    }));
    setActiveTab('jadwal');
  };

  const handleResetSampleData = () => {
    setState(INITIAL_TOURNAMENT_STATE);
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
        </main>

        <footer className="border-t border-slate-200 bg-white mt-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              AFC - Futsal · Turnamen Futsal 4 Tim Semi Kompetisi
            </div>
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

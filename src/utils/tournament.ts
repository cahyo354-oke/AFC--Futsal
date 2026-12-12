import type { Match, StandingRow, Team, TournamentState } from '../types/futsal';

const STORAGE_KEY = 'futsalliga4_tournament_v1';

export const TEAM_COLOR_OPTIONS = [
  { label: 'Zamrud', value: '#059669' },
  { label: 'Biru', value: '#2563EB' },
  { label: 'Amber', value: '#D97706' },
  { label: 'Merah', value: '#DC2626' },
  { label: 'Nila', value: '#4F46E5' },
  { label: 'Slate', value: '#334155' },
];

export const DEFAULT_TEAMS: Team[] = [
  { id: 'team-1', name: 'Garuda Muda FC', shortCode: 'GRD', color: '#059669' },
  { id: 'team-2', name: 'Rajawali Futsal', shortCode: 'RJW', color: '#2563EB' },
  { id: 'team-3', name: 'Elang Timur', shortCode: 'ELG', color: '#D97706' },
  { id: 'team-4', name: 'Bintang Selatan', shortCode: 'BTN', color: '#DC2626' },
];

export const DEFAULT_MATCHES: Match[] = [
  {
    id: 'match-1',
    homeTeamId: 'team-1',
    awayTeamId: 'team-2',
    date: '2026-12-12',
    time: '19:00',
    referee: 'Rachmat',
    status: 'finished',
    homeScore: 4,
    awayScore: 2,
  },
  {
    id: 'match-2',
    homeTeamId: 'team-3',
    awayTeamId: 'team-4',
    date: '2026-12-12',
    time: '20:15',
    referee: 'Muhajir',
    status: 'finished',
    homeScore: 3,
    awayScore: 3,
  },
  {
    id: 'match-3',
    homeTeamId: 'team-1',
    awayTeamId: 'team-3',
    date: '2026-12-13',
    time: '19:00',
    referee: 'Ridwan',
    status: 'finished',
    homeScore: 3,
    awayScore: 1,
  },
  {
    id: 'match-4',
    homeTeamId: 'team-2',
    awayTeamId: 'team-4',
    date: '2026-12-13',
    time: '20:15',
    referee: 'Rachmat',
    status: 'finished',
    homeScore: 5,
    awayScore: 2,
  },
  {
    id: 'match-5',
    homeTeamId: 'team-4',
    awayTeamId: 'team-1',
    date: '2026-12-14',
    time: '19:00',
    referee: 'Muhajir',
    status: 'scheduled',
    homeScore: null,
    awayScore: null,
  },
  {
    id: 'match-6',
    homeTeamId: 'team-2',
    awayTeamId: 'team-3',
    date: '2026-12-14',
    time: '20:15',
    referee: 'Ridwan',
    status: 'scheduled',
    homeScore: null,
    awayScore: null,
  },
];

export const INITIAL_TOURNAMENT_STATE: TournamentState = {
  tournamentName: 'AL-IRSYAD FUN COMPETITION - FUTSAL',
  teams: DEFAULT_TEAMS,
  matches: DEFAULT_MATCHES,
};

export function loadTournamentState(): TournamentState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_TOURNAMENT_STATE;
    const parsed = JSON.parse(raw) as Partial<TournamentState>;
    if (!Array.isArray(parsed.teams) || parsed.teams.length !== 4 || !Array.isArray(parsed.matches)) {
      return INITIAL_TOURNAMENT_STATE;
    }
    const storedName = parsed.tournamentName;
    const tournamentName =
      !storedName || storedName === 'Piala Semi Kompetisi Futsal 4 Tim'
        ? INITIAL_TOURNAMENT_STATE.tournamentName
        : storedName;
    const legacyRefMap: Record<string, string> = {
      'Hendra Wijaya': 'Rachmat',
      'Agus Pratama': 'Muhajir',
      'Budi Santoso': 'Ridwan',
      'Dimas Saputra': 'Muhajir',
      'Rachmat Cahyono': 'Rachmat',
      'M. Muhajir': 'Muhajir',
    };
    const migratedMatches = parsed.matches.map((m) => ({
      ...m,
      referee: legacyRefMap[m.referee] ?? m.referee,
    }));
    return {
      tournamentName,
      teams: parsed.teams,
      matches: migratedMatches,
    };
  } catch {
    return INITIAL_TOURNAMENT_STATE;
  }
}

export function saveTournamentState(state: TournamentState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function generateSemiKompetisiMatches(teams: Team[], startDateStr = '2026-12-12'): Match[] {
  if (teams.length < 4) return [];
  const [t1, t2, t3, t4] = teams;
  const referees = ['Rachmat', 'Muhajir', 'Ridwan'];

  const addDays = (base: string, days: number): string => {
    const [y, m, d] = base.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, (d || 1) + days);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const pairs: Array<{ home: Team; away: Team; dayOffset: number; time: string; refIdx: number }> = [
    { home: t1, away: t2, dayOffset: 0, time: '19:00', refIdx: 0 },
    { home: t3, away: t4, dayOffset: 0, time: '20:15', refIdx: 1 },
    { home: t1, away: t3, dayOffset: 1, time: '19:00', refIdx: 2 },
    { home: t2, away: t4, dayOffset: 1, time: '20:15', refIdx: 0 },
    { home: t4, away: t1, dayOffset: 2, time: '19:00', refIdx: 1 },
    { home: t2, away: t3, dayOffset: 2, time: '20:15', refIdx: 2 },
  ];

  return pairs.map((p, idx) => ({
    id: `match-${Date.now()}-${idx + 1}`,
    homeTeamId: p.home.id,
    awayTeamId: p.away.id,
    date: addDays(startDateStr, p.dayOffset),
    time: p.time,
    referee: referees[p.refIdx],
    status: 'scheduled',
    homeScore: null,
    awayScore: null,
  }));
}

export function sortMatchesChronologically(matches: Match[]): Match[] {
  return [...matches].sort((a, b) => {
    const dtA = `${a.date}T${a.time}`;
    const dtB = `${b.date}T${b.time}`;
    return dtA.localeCompare(dtB);
  });
}

export function calculateStandings(teams: Team[], matches: Match[]): StandingRow[] {
  const map = new Map<string, Omit<StandingRow, 'rank'>>();

  for (const team of teams) {
    map.set(team.id, {
      team,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
      form: [],
    });
  }

  const ordered = sortMatchesChronologically(matches);

  for (const match of ordered) {
    if (
      match.status !== 'finished' ||
      match.homeScore === null ||
      match.awayScore === null
    ) {
      continue;
    }

    const homeRow = map.get(match.homeTeamId);
    const awayRow = map.get(match.awayTeamId);
    if (!homeRow || !awayRow) continue;

    const hg = Math.max(0, Number(match.homeScore));
    const ag = Math.max(0, Number(match.awayScore));

    homeRow.played += 1;
    awayRow.played += 1;
    homeRow.goalsFor += hg;
    homeRow.goalsAgainst += ag;
    awayRow.goalsFor += ag;
    awayRow.goalsAgainst += hg;

    if (hg > ag) {
      homeRow.won += 1;
      homeRow.points += 3;
      homeRow.form.push('M');
      awayRow.lost += 1;
      awayRow.form.push('K');
    } else if (hg < ag) {
      awayRow.won += 1;
      awayRow.points += 3;
      awayRow.form.push('M');
      homeRow.lost += 1;
      homeRow.form.push('K');
    } else {
      homeRow.drawn += 1;
      awayRow.drawn += 1;
      homeRow.points += 1;
      awayRow.points += 1;
      homeRow.form.push('S');
      awayRow.form.push('S');
    }
  }

  const rows = Array.from(map.values()).map((row) => ({
    ...row,
    goalDifference: row.goalsFor - row.goalsAgainst,
    form: row.form.slice(-5),
  }));

  rows.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    if (b.won !== a.won) return b.won - a.won;
    return a.team.name.localeCompare(b.team.name, 'id');
  });

  return rows.map((row, index) => ({
    ...row,
    rank: index + 1,
  }));
}

export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [y, m, d] = parts;
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatShortCode(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'TIM';
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  if (words.length === 2) return (words[0].slice(0, 2) + words[1].slice(0, 1)).toUpperCase();
  return (words[0][0] + words[1][0] + words[2][0]).toUpperCase();
}

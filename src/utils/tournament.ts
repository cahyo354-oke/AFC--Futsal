import type { CategoryId, Match, StandingRow, Team, TournamentState } from '../types/futsal';

export const TEAM_COLOR_OPTIONS = [
  { label: 'Zamrud', value: '#059669' },
  { label: 'Biru', value: '#2563EB' },
  { label: 'Amber', value: '#D97706' },
  { label: 'Merah', value: '#DC2626' },
  { label: 'Nila', value: '#4F46E5' },
  { label: 'Slate', value: '#334155' },
];

export const DEFAULT_SENIOR_TEAMS: Team[] = [
  { id: 'senior-team-1', name: 'Garuda Muda FC', shortCode: 'GRD', color: '#059669' },
  { id: 'senior-team-2', name: 'Rajawali Futsal', shortCode: 'RJW', color: '#2563EB' },
  { id: 'senior-team-3', name: 'Elang Timur', shortCode: 'ELG', color: '#D97706' },
  { id: 'senior-team-4', name: 'Bintang Selatan', shortCode: 'BTN', color: '#DC2626' },
];

export const DEFAULT_JUNIOR_TEAMS: Team[] = [
  { id: 'junior-team-1', name: 'Tunas Harapan', shortCode: 'TNS', color: '#059669' },
  { id: 'junior-team-2', name: 'Singa Junior', shortCode: 'SNG', color: '#2563EB' },
  { id: 'junior-team-3', name: 'Kancil Cepat', shortCode: 'KNC', color: '#D97706' },
  { id: 'junior-team-4', name: 'Putra Utama', shortCode: 'PTR', color: '#4F46E5' },
];

export const DEFAULT_SENIOR_MATCHES: Match[] = [
  {
    id: 'senior-match-1',
    homeTeamId: 'senior-team-1',
    awayTeamId: 'senior-team-2',
    date: '2026-12-12',
    time: '19:00',
    referee: 'Rachmat',
    status: 'finished',
    homeScore: 4,
    awayScore: 2,
  },
  {
    id: 'senior-match-2',
    homeTeamId: 'senior-team-3',
    awayTeamId: 'senior-team-4',
    date: '2026-12-12',
    time: '20:15',
    referee: 'Muhajir',
    status: 'finished',
    homeScore: 3,
    awayScore: 3,
  },
  {
    id: 'senior-match-3',
    homeTeamId: 'senior-team-1',
    awayTeamId: 'senior-team-3',
    date: '2026-12-13',
    time: '19:00',
    referee: 'Ridwan',
    status: 'finished',
    homeScore: 3,
    awayScore: 1,
  },
  {
    id: 'senior-match-4',
    homeTeamId: 'senior-team-2',
    awayTeamId: 'senior-team-4',
    date: '2026-12-13',
    time: '20:15',
    referee: 'Rachmat',
    status: 'finished',
    homeScore: 5,
    awayScore: 2,
  },
  {
    id: 'senior-match-5',
    homeTeamId: 'senior-team-4',
    awayTeamId: 'senior-team-1',
    date: '2026-12-14',
    time: '19:00',
    referee: 'Muhajir',
    status: 'scheduled',
    homeScore: null,
    awayScore: null,
  },
  {
    id: 'senior-match-6',
    homeTeamId: 'senior-team-2',
    awayTeamId: 'senior-team-3',
    date: '2026-12-14',
    time: '20:15',
    referee: 'Ridwan',
    status: 'scheduled',
    homeScore: null,
    awayScore: null,
  },
];

export const DEFAULT_JUNIOR_MATCHES: Match[] = [
  {
    id: 'junior-match-1',
    homeTeamId: 'junior-team-1',
    awayTeamId: 'junior-team-2',
    date: '2026-12-12',
    time: '15:00',
    referee: 'Rachmat',
    status: 'finished',
    homeScore: 2,
    awayScore: 1,
  },
  {
    id: 'junior-match-2',
    homeTeamId: 'junior-team-3',
    awayTeamId: 'junior-team-4',
    date: '2026-12-12',
    time: '16:15',
    referee: 'Muhajir',
    status: 'finished',
    homeScore: 1,
    awayScore: 3,
  },
  {
    id: 'junior-match-3',
    homeTeamId: 'junior-team-1',
    awayTeamId: 'junior-team-3',
    date: '2026-12-13',
    time: '15:00',
    referee: 'Ridwan',
    status: 'scheduled',
    homeScore: null,
    awayScore: null,
  },
  {
    id: 'junior-match-4',
    homeTeamId: 'junior-team-2',
    awayTeamId: 'junior-team-4',
    date: '2026-12-13',
    time: '16:15',
    referee: 'Rachmat',
    status: 'scheduled',
    homeScore: null,
    awayScore: null,
  },
  {
    id: 'junior-match-5',
    homeTeamId: 'junior-team-4',
    awayTeamId: 'junior-team-1',
    date: '2026-12-14',
    time: '15:00',
    referee: 'Muhajir',
    status: 'scheduled',
    homeScore: null,
    awayScore: null,
  },
  {
    id: 'junior-match-6',
    homeTeamId: 'junior-team-2',
    awayTeamId: 'junior-team-3',
    date: '2026-12-14',
    time: '16:15',
    referee: 'Ridwan',
    status: 'scheduled',
    homeScore: null,
    awayScore: null,
  },
];

export const INITIAL_STATE_BY_CATEGORY: Record<CategoryId, TournamentState> = {
  senior: {
    tournamentName: 'AL-IRSYAD FUN COMPETITION - FUTSAL SENIOR',
    teams: DEFAULT_SENIOR_TEAMS,
    matches: DEFAULT_SENIOR_MATCHES,
  },
  junior: {
    tournamentName: 'AL-IRSYAD FUN COMPETITION - FUTSAL JUNIOR',
    teams: DEFAULT_JUNIOR_TEAMS,
    matches: DEFAULT_JUNIOR_MATCHES,
  },
};

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export function normalizeTournamentState(
  raw: unknown,
  category: CategoryId
): TournamentState | null {
  if (!raw || typeof raw !== 'object') return null;

  let parsedRaw: unknown = raw;
  if (typeof raw === 'string') {
    try {
      parsedRaw = JSON.parse(raw);
    } catch {
      return null;
    }
  }

  if (!parsedRaw || typeof parsedRaw !== 'object') return null;
  const parsed = parsedRaw as Partial<TournamentState>;

  if (!Array.isArray(parsed.teams) || parsed.teams.length !== 4 || !Array.isArray(parsed.matches)) {
    return null;
  }

  const validTeams: Team[] = [];
  for (const item of parsed.teams) {
    if (!item || typeof item !== 'object') return null;
    const t = item as Partial<Team>;
    if (typeof t.id !== 'string' || typeof t.name !== 'string' || !t.id.trim() || !t.name.trim()) {
      return null;
    }
    const cleanName = t.name.trim().slice(0, 40);
    const cleanCode =
      typeof t.shortCode === 'string' && t.shortCode.trim()
        ? t.shortCode.trim().slice(0, 3).toUpperCase()
        : formatShortCode(cleanName);
    const cleanColor =
      typeof t.color === 'string' && HEX_COLOR_RE.test(t.color) ? t.color : '#059669';
    validTeams.push({
      id: t.id,
      name: cleanName,
      shortCode: cleanCode,
      color: cleanColor,
    });
  }

  const legacyRefMap: Record<string, string> = {
    'Hendra Wijaya': 'Rachmat',
    'Agus Pratama': 'Muhajir',
    'Budi Santoso': 'Ridwan',
    'Dimas Saputra': 'Muhajir',
    'Rachmat Cahyono': 'Rachmat',
    'M. Muhajir': 'Muhajir',
  };

  const validMatches: Match[] = [];
  for (const item of parsed.matches) {
    if (!item || typeof item !== 'object') continue;
    const m = item as Partial<Match>;
    if (
      typeof m.id !== 'string' ||
      typeof m.homeTeamId !== 'string' ||
      typeof m.awayTeamId !== 'string' ||
      typeof m.date !== 'string' ||
      typeof m.time !== 'string' ||
      typeof m.referee !== 'string'
    ) {
      continue;
    }
    const status = m.status === 'finished' ? 'finished' : 'scheduled';
    const homeScore =
      status === 'finished' && typeof m.homeScore === 'number' && Number.isFinite(m.homeScore)
        ? Math.max(0, Math.floor(m.homeScore))
        : null;
    const awayScore =
      status === 'finished' && typeof m.awayScore === 'number' && Number.isFinite(m.awayScore)
        ? Math.max(0, Math.floor(m.awayScore))
        : null;

    const cleanReferee = m.referee.trim().slice(0, 50);
    validMatches.push({
      id: m.id,
      homeTeamId: m.homeTeamId,
      awayTeamId: m.awayTeamId,
      date: m.date,
      time: m.time,
      referee: legacyRefMap[cleanReferee] ?? cleanReferee,
      status: homeScore !== null && awayScore !== null ? 'finished' : 'scheduled',
      homeScore,
      awayScore,
    });
  }

  const defaultName = INITIAL_STATE_BY_CATEGORY[category].tournamentName;
  const storedName = typeof parsed.tournamentName === 'string' ? parsed.tournamentName.trim() : '';
  const tournamentName =
    !storedName || storedName === 'Piala Semi Kompetisi Futsal 4 Tim'
      ? defaultName
      : storedName.slice(0, 80);

  return {
    tournamentName,
    teams: validTeams,
    matches: validMatches,
  };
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

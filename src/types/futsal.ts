export type PageTab = 'jadwal' | 'klasemen' | 'juara';

export type CategoryId = 'senior' | 'junior';

export type AdminRole = 'senior' | 'junior' | 'super';

export interface Team {
  id: string;
  name: string;
  shortCode: string;
  color: string;
}

export type MatchStatus = 'scheduled' | 'finished';

export interface Match {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  referee: string;
  round?: number;
  status: MatchStatus;
  homeScore: number | null;
  awayScore: number | null;
}

export interface StandingRow {
  team: Team;
  rank: number;
  played: number; // Main
  won: number; // Menang
  drawn: number; // Seri
  lost: number; // Kalah
  goalsFor: number; // Gol Memasukkan
  goalsAgainst: number; // Gol Kemasukan
  goalDifference: number; // Selisih Gol
  points: number; // Skor
  form: Array<'M' | 'S' | 'K'>;
}

export interface TournamentState {
  tournamentName: string;
  teams: Team[];
  matches: Match[];
}

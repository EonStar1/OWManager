export type Role = 'Tank' | 'Damage' | 'Support';
export type League = 'NA' | 'EMEA' | 'CHINA' | 'KOREA' | 'JAPAN' | 'PACIFIC';

export interface Player {
  id: string;
  name: string;
  role: Role;
  overall: number;
  price: number;
  teamId: string | null; // null if free agent
  isStarter: boolean;
  accuracy: number;
  healing: number;
  ultCharge: number;
}

export interface Team {
  id: string;
  name: string;
  league: League;
  isPlayer: boolean;
  points: number;
  wins: number;
  losses: number;
  draws: number;
  matchesPlayed: number;
  circuitPoints: number;
  mapDiff: number;
}

export interface MatchResult {
  week: number;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number;
  awayScore: number;
  logs: string[];
}

export interface TourneyResult {
  name: string;
  champion: Team;
  runnerUp: Team;
  logs: string[];
  placements: { teamId: string; points: number; placement: string }[];
  playoffMatches?: PlayoffMatchDef[];
  groupMatches?: PlayoffMatchDef[];
  groups?: { name: string; teams: string[] }[];
}

export interface PlayoffMatchDef {
  id: string;
  name: string;
  t1Id: string | { ref: string; type: 'winner' | 'loser' };
  t2Id: string | { ref: string; type: 'winner' | 'loser' };
  isBo7: boolean;
  result?: { winnerId: string; loserId: string; score: string; s1: number; s2: number };
  loserPlacement?: { points: number; placement: string };
  winnerPlacement?: { points: number; placement: string };
}

export interface ActiveTournament {
  name: string;
  stage: 'GROUP_STAGE' | 'PLAYOFFS' | 'FINISHED';
  groupMatches?: PlayoffMatchDef[];
  groups?: { name: string; teams: string[] }[];
  playoffMatches: PlayoffMatchDef[];
  currentMatchIndex: number;
  logs: string[];
  placements: { teamId: string; points: number; placement: string }[];
  champion?: Team;
  runnerUp?: Team;
}

export interface GameState {
  week: number;
  budget: number;
  players: Player[];
  teams: Team[];
  matchHistory: MatchResult[];
  activeTournamentResult: TourneyResult | null;
  activeTournament: ActiveTournament | null;
  tournamentResults: TourneyResult[];
}

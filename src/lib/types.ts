// Game types for Name Game

export interface Player {
  id: string;
  name: string;
  gameId: string;
  team?: 'A' | 'B';
  isCreator: boolean;
  names: string[];
  createdAt: string;
}

export interface Game {
  id: string;
  code: string;
  status: 'lobby' | 'teams' | 'playing' | 'between_rounds' | 'finished';
  minNames: number;
  maxNames: number;
  turnDuration: number; // in seconds
  currentRound: number; // 1, 2, or 3
  currentTeam: 'A' | 'B';
  teamAScore: number;
  teamBScore: number;
  currentTurnScore: number;
  namesPool: string[]; // shuffled names for current round
  currentNameIndex: number;
  skipsUsedTeamA: number;
  skipsUsedTeamB: number;
  turnStartTime?: string;
  turnTimeRemaining: number;
  creatorId: string;
  createdAt: string;
}

export interface GameState {
  game: Game | null;
  players: Player[];
  currentPlayer: Player | null;
  loading: boolean;
  error: string | null;
}

export type GameAction =
  | { type: 'SET_GAME'; payload: Game }
  | { type: 'SET_PLAYERS'; payload: Player[] }
  | { type: 'SET_CURRENT_PLAYER'; payload: Player }
  | { type: 'UPDATE_GAME'; payload: Partial<Game> }
  | { type: 'ADD_PLAYER'; payload: Player }
  | { type: 'UPDATE_PLAYER'; payload: Player }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'RESET' };

'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { supabase, generateGameCode, shuffleArray } from './supabase';
import { Game, Player, GameState, GameAction } from './types';
import { v4 as uuidv4 } from 'uuid';

const initialState: GameState = {
  game: null,
  players: [],
  currentPlayer: null,
  loading: false,
  error: null,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SET_GAME':
      return { ...state, game: action.payload };
    case 'SET_PLAYERS':
      return { ...state, players: action.payload };
    case 'SET_CURRENT_PLAYER':
      return { ...state, currentPlayer: action.payload };
    case 'UPDATE_GAME':
      return { ...state, game: state.game ? { ...state.game, ...action.payload } : null };
    case 'ADD_PLAYER':
      return { ...state, players: [...state.players, action.payload] };
    case 'UPDATE_PLAYER':
      return {
        ...state,
        players: state.players.map(p => p.id === action.payload.id ? action.payload : p),
        currentPlayer: state.currentPlayer?.id === action.payload.id ? action.payload : state.currentPlayer,
      };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

interface GameContextType extends GameState {
  createGame: (minNames: number, maxNames: number, turnDuration: number, creatorName: string) => Promise<{ game: Game; player: Player } | null>;
  joinGame: (code: string, playerName: string) => Promise<Player | null>;
  submitNames: (playerId: string, names: string[]) => Promise<boolean>;
  addPlayerFromSameDevice: (playerName: string) => Promise<Player | null>;
  subscribeToGame: (gameId: string) => void;
  assignTeams: (assignments: { playerId: string; team: 'A' | 'B' }[]) => Promise<boolean>;
  randomizeTeams: () => Promise<boolean>;
  startGame: () => Promise<boolean>;
  nextName: (correct: boolean) => Promise<void>;
  skipName: () => Promise<void>;
  endTurn: () => Promise<void>;
  startNextRound: () => Promise<void>;
  updateTurnTime: (timeRemaining: number) => Promise<void>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

// Helper to convert DB row to Game object
function dbToGame(row: Record<string, unknown>): Game {
  return {
    id: row.id as string,
    code: row.code as string,
    status: row.status as Game['status'],
    minNames: row.min_names as number,
    maxNames: row.max_names as number,
    turnDuration: row.turn_duration as number,
    currentRound: row.current_round as number,
    currentTeam: row.current_team as 'A' | 'B',
    teamAScore: row.team_a_score as number,
    teamBScore: row.team_b_score as number,
    currentTurnScore: row.current_turn_score as number,
    namesPool: row.names_pool as string[],
    currentNameIndex: row.current_name_index as number,
    skipsUsedTeamA: row.skips_used_team_a as number,
    skipsUsedTeamB: row.skips_used_team_b as number,
    turnStartTime: row.turn_start_time as string | undefined,
    turnTimeRemaining: row.turn_time_remaining as number,
    creatorId: row.creator_id as string,
    createdAt: row.created_at as string,
  };
}

// Helper to convert DB row to Player object
function dbToPlayer(row: Record<string, unknown>): Player {
  return {
    id: row.id as string,
    name: row.name as string,
    gameId: row.game_id as string,
    team: row.team as 'A' | 'B' | undefined,
    isCreator: row.is_creator as boolean,
    names: row.names as string[],
    createdAt: row.created_at as string,
  };
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const createGame = async (minNames: number, maxNames: number, turnDuration: number, creatorName: string): Promise<{ game: Game; player: Player } | null> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const code = generateGameCode();
      const creatorId = uuidv4();

      // Create game
      const { data: gameData, error: gameError } = await supabase
        .from('games')
        .insert({
          code,
          min_names: minNames,
          max_names: maxNames,
          turn_duration: turnDuration,
          turn_time_remaining: turnDuration,
          creator_id: creatorId,
        })
        .select()
        .single();

      if (gameError) throw gameError;

      const game = dbToGame(gameData);

      // Create creator as player
      const { data: playerData, error: playerError } = await supabase
        .from('players')
        .insert({
          id: creatorId,
          name: creatorName,
          game_id: game.id,
          is_creator: true,
        })
        .select()
        .single();

      if (playerError) throw playerError;

      const player = dbToPlayer(playerData);

      dispatch({ type: 'SET_GAME', payload: game });
      dispatch({ type: 'SET_PLAYERS', payload: [player] });
      dispatch({ type: 'SET_CURRENT_PLAYER', payload: player });
      dispatch({ type: 'SET_LOADING', payload: false });

      return { game, player };
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
      dispatch({ type: 'SET_LOADING', payload: false });
      return null;
    }
  };

  const joinGame = async (code: string, playerName: string): Promise<Player | null> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      // Find game by code
      const { data: gameData, error: gameError } = await supabase
        .from('games')
        .select()
        .eq('code', code.toUpperCase())
        .single();

      if (gameError) throw new Error('Game not found');

      const game = dbToGame(gameData);

      if (game.status !== 'lobby') {
        throw new Error('Game has already started');
      }

      // Create player
      const { data: playerData, error: playerError } = await supabase
        .from('players')
        .insert({
          name: playerName,
          game_id: game.id,
          is_creator: false,
        })
        .select()
        .single();

      if (playerError) throw playerError;

      const player = dbToPlayer(playerData);

      // Get all players
      const { data: playersData } = await supabase
        .from('players')
        .select()
        .eq('game_id', game.id);

      const players = (playersData || []).map(dbToPlayer);

      dispatch({ type: 'SET_GAME', payload: game });
      dispatch({ type: 'SET_PLAYERS', payload: players });
      dispatch({ type: 'SET_CURRENT_PLAYER', payload: player });
      dispatch({ type: 'SET_LOADING', payload: false });

      return player;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
      dispatch({ type: 'SET_LOADING', payload: false });
      return null;
    }
  };

  const submitNames = async (playerId: string, names: string[]): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('players')
        .update({ names })
        .eq('id', playerId);

      if (error) throw error;

      dispatch({
        type: 'UPDATE_PLAYER',
        payload: { ...state.players.find(p => p.id === playerId)!, names },
      });

      return true;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
      return false;
    }
  };

  const addPlayerFromSameDevice = async (playerName: string): Promise<Player | null> => {
    if (!state.game) return null;

    try {
      const { data: playerData, error: playerError } = await supabase
        .from('players')
        .insert({
          name: playerName,
          game_id: state.game.id,
          is_creator: false,
        })
        .select()
        .single();

      if (playerError) throw playerError;

      const player = dbToPlayer(playerData);
      dispatch({ type: 'SET_CURRENT_PLAYER', payload: player });

      return player;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
      return null;
    }
  };

  const subscribeToGame = useCallback((gameId: string) => {
    // Subscribe to game changes
    const gameChannel = supabase
      .channel(`game:${gameId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'games',
          filter: `id=eq.${gameId}`,
        },
        (payload) => {
          if (payload.new) {
            dispatch({ type: 'SET_GAME', payload: dbToGame(payload.new as Record<string, unknown>) });
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'players',
          filter: `game_id=eq.${gameId}`,
        },
        async () => {
          // Refetch all players when there's a change
          const { data } = await supabase
            .from('players')
            .select()
            .eq('game_id', gameId);
          if (data) {
            dispatch({ type: 'SET_PLAYERS', payload: data.map(dbToPlayer) });
          }
        }
      )
      .subscribe();

    return () => {
      gameChannel.unsubscribe();
    };
  }, []);

  const assignTeams = async (assignments: { playerId: string; team: 'A' | 'B' }[]): Promise<boolean> => {
    try {
      for (const { playerId, team } of assignments) {
        const { error } = await supabase
          .from('players')
          .update({ team })
          .eq('id', playerId);
        if (error) throw error;
      }
      return true;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
      return false;
    }
  };

  const randomizeTeams = async (): Promise<boolean> => {
    try {
      const shuffledPlayers = shuffleArray(state.players);
      const halfPoint = Math.ceil(shuffledPlayers.length / 2);

      const assignments = shuffledPlayers.map((player, index) => ({
        playerId: player.id,
        team: (index < halfPoint ? 'A' : 'B') as 'A' | 'B',
      }));

      return assignTeams(assignments);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
      return false;
    }
  };

  const startGame = async (): Promise<boolean> => {
    if (!state.game) return false;

    try {
      // Collect all names from all players
      const allNames = state.players.flatMap(p => p.names);
      const shuffledNames = shuffleArray(allNames);

      const { error } = await supabase
        .from('games')
        .update({
          status: 'playing',
          names_pool: shuffledNames,
          current_name_index: 0,
          current_round: 1,
          current_team: 'A',
          turn_start_time: new Date().toISOString(),
          turn_time_remaining: state.game.turnDuration,
        })
        .eq('id', state.game.id);

      if (error) throw error;
      return true;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
      return false;
    }
  };

  const nextName = async (correct: boolean): Promise<void> => {
    if (!state.game) return;

    const newIndex = state.game.currentNameIndex + 1;
    const newTurnScore = correct ? state.game.currentTurnScore + 1 : state.game.currentTurnScore;
    const newTeamAScore = correct && state.game.currentTeam === 'A'
      ? state.game.teamAScore + 1
      : state.game.teamAScore;
    const newTeamBScore = correct && state.game.currentTeam === 'B'
      ? state.game.teamBScore + 1
      : state.game.teamBScore;

    // Check if we've gone through all names
    if (newIndex >= state.game.namesPool.length) {
      // Round complete
      if (state.game.currentRound >= 3) {
        // Game finished
        await supabase
          .from('games')
          .update({
            status: 'finished',
            team_a_score: newTeamAScore,
            team_b_score: newTeamBScore,
            current_turn_score: 0,
          })
          .eq('id', state.game.id);
      } else {
        // Move to between rounds
        await supabase
          .from('games')
          .update({
            status: 'between_rounds',
            team_a_score: newTeamAScore,
            team_b_score: newTeamBScore,
            current_turn_score: 0,
          })
          .eq('id', state.game.id);
      }
    } else {
      await supabase
        .from('games')
        .update({
          current_name_index: newIndex,
          current_turn_score: newTurnScore,
          team_a_score: newTeamAScore,
          team_b_score: newTeamBScore,
        })
        .eq('id', state.game.id);
    }
  };

  const skipName = async (): Promise<void> => {
    if (!state.game) return;

    const currentTeamSkips = state.game.currentTeam === 'A'
      ? state.game.skipsUsedTeamA
      : state.game.skipsUsedTeamB;

    // Check if skip is allowed (1 skip per round per team)
    const maxSkipsPerRound = 1;
    const skipsThisRound = Math.floor(currentTeamSkips / state.game.currentRound);
    if (skipsThisRound >= maxSkipsPerRound) return;

    // Move current name to end of pool
    const newNamesPool = [...state.game.namesPool];
    const skippedName = newNamesPool.splice(state.game.currentNameIndex, 1)[0];
    newNamesPool.push(skippedName);

    const updateData: Record<string, unknown> = {
      names_pool: newNamesPool,
    };

    if (state.game.currentTeam === 'A') {
      updateData.skips_used_team_a = state.game.skipsUsedTeamA + 1;
    } else {
      updateData.skips_used_team_b = state.game.skipsUsedTeamB + 1;
    }

    await supabase
      .from('games')
      .update(updateData)
      .eq('id', state.game.id);
  };

  const endTurn = async (): Promise<void> => {
    if (!state.game) return;

    const nextTeam = state.game.currentTeam === 'A' ? 'B' : 'A';

    await supabase
      .from('games')
      .update({
        current_team: nextTeam,
        current_turn_score: 0,
        turn_start_time: new Date().toISOString(),
        turn_time_remaining: state.game.turnDuration,
      })
      .eq('id', state.game.id);
  };

  const startNextRound = async (): Promise<void> => {
    if (!state.game) return;

    const allNames = state.players.flatMap(p => p.names);
    const shuffledNames = shuffleArray(allNames);

    await supabase
      .from('games')
      .update({
        status: 'playing',
        current_round: state.game.currentRound + 1,
        names_pool: shuffledNames,
        current_name_index: 0,
        current_turn_score: 0,
        turn_start_time: new Date().toISOString(),
        skips_used_team_a: 0,
        skips_used_team_b: 0,
      })
      .eq('id', state.game.id);
  };

  const updateTurnTime = async (timeRemaining: number): Promise<void> => {
    if (!state.game) return;

    await supabase
      .from('games')
      .update({ turn_time_remaining: timeRemaining })
      .eq('id', state.game.id);
  };

  useEffect(() => {
    if (state.game?.id) {
      const unsubscribe = subscribeToGame(state.game.id);
      return unsubscribe;
    }
  }, [state.game?.id, subscribeToGame]);

  return (
    <GameContext.Provider
      value={{
        ...state,
        createGame,
        joinGame,
        submitNames,
        addPlayerFromSameDevice,
        subscribeToGame,
        assignTeams,
        randomizeTeams,
        startGame,
        nextName,
        skipName,
        endTurn,
        startNextRound,
        updateTurnTime,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}

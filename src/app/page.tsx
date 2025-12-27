'use client';

import { useState } from 'react';
import { useGame } from '@/lib/gameContext';
import CreateGame from '@/components/CreateGame';
import JoinGame from '@/components/JoinGame';
import PlayerSubmitNames from '@/components/PlayerSubmitNames';
import CreatorLobby from '@/components/CreatorLobby';
import TeamSetup from '@/components/TeamSetup';
import GamePlay from '@/components/GamePlay';
import BetweenRounds from '@/components/BetweenRounds';
import GameOver from '@/components/GameOver';
import ThankYou from '@/components/ThankYou';

type View = 'home' | 'create' | 'join';

export default function Home() {
  const [view, setView] = useState<View>('home');
  const { game, currentPlayer } = useGame();

  // If we have a game, show the appropriate screen
  if (game) {
    // Game is finished
    if (game.status === 'finished') {
      return <GameOver />;
    }

    // Between rounds
    if (game.status === 'between_rounds') {
      if (currentPlayer?.isCreator) {
        return <BetweenRounds />;
      }
      return <ThankYou showAddPlayer={false} message="Round complete! Waiting for next round..." />;
    }

    // Game is playing
    if (game.status === 'playing') {
      if (currentPlayer?.isCreator) {
        return <GamePlay />;
      }
      return <ThankYou showAddPlayer={false} message="Game in progress! Watch the main screen." />;
    }

    // Team setup phase
    if (game.status === 'teams') {
      if (currentPlayer?.isCreator) {
        return <TeamSetup />;
      }
      return <ThankYou showAddPlayer={false} message="Teams are being organized..." />;
    }

    // Lobby phase
    if (game.status === 'lobby') {
      // Creator sees the lobby with all players
      if (currentPlayer?.isCreator) {
        return <CreatorLobby />;
      }

      // Non-creator: check if they've submitted names
      if (currentPlayer && currentPlayer.names.length > 0) {
        return <ThankYou showAddPlayer={true} />;
      }

      // Non-creator needs to submit names
      if (currentPlayer) {
        return <PlayerSubmitNames />;
      }
    }
  }

  // No game yet, show home/create/join
  if (view === 'create') {
    return <CreateGame onBack={() => setView('home')} />;
  }

  if (view === 'join') {
    return <JoinGame onBack={() => setView('home')} />;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 100%)' }}>
      <div className="text-center slide-up">
        <h1 className="text-6xl font-extrabold text-white mb-4 drop-shadow-lg">
          Name Game
        </h1>
        <p className="text-2xl font-semibold mb-12" style={{ color: '#ffc857' }}>
          Party Edition!
        </p>

        <div className="flex flex-col gap-4 w-full max-w-xs mx-auto">
          <button
            onClick={() => setView('create')}
            className="btn-primary text-xl"
          >
            Create Game
          </button>

          <button
            onClick={() => setView('join')}
            className="btn-outline text-xl"
            style={{ borderColor: '#ffc857', color: '#ffc857' }}
          >
            Join Game
          </button>
        </div>

        <div className="mt-16 text-white/60 text-sm">
          <p>A party game for 4+ players</p>
          <p>Split into teams, guess the names!</p>
        </div>
      </div>
    </div>
  );
}

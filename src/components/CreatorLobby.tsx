'use client';

import { useGame } from '@/lib/gameContext';
import { supabase } from '@/lib/supabase';

export default function CreatorLobby() {
  const { game, players } = useGame();

  if (!game) return null;

  const playersWithNames = players.filter(p => p.names.length > 0);
  const playersWaiting = players.filter(p => p.names.length === 0);
  const totalNames = players.reduce((acc, p) => acc + p.names.length, 0);

  const canProceed = players.length >= 4 && playersWaiting.length === 0;

  const handleProceedToTeams = async () => {
    await supabase
      .from('games')
      .update({ status: 'teams' })
      .eq('id', game.id);
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-6" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 100%)' }}>
      <div className="w-full max-w-lg">
        <div className="text-center mb-8 slide-up">
          <h1 className="text-4xl font-bold text-white mb-2">Game Lobby</h1>
          <div className="game-code inline-block">{game.code}</div>
          <p className="text-white/70 mt-4">Share this code with your friends!</p>
        </div>

        <div className="card mb-6 slide-up">
          <h3 className="text-lg font-semibold mb-4" style={{ color: '#1e3a5f' }}>
            Players ({players.length})
          </h3>

          <div className="space-y-3">
            {players.map((player) => (
              <div
                key={player.id}
                className="flex items-center justify-between p-3 rounded-lg"
                style={{ background: player.names.length > 0 ? '#dcfce7' : '#fef3c7' }}
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium">{player.name}</span>
                  {player.isCreator && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gold text-navy-dark">
                      Host
                    </span>
                  )}
                </div>
                <span className={`text-sm ${player.names.length > 0 ? 'text-green-600' : 'text-amber-600'}`}>
                  {player.names.length > 0
                    ? `${player.names.length} names`
                    : 'Waiting...'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card mb-6 slide-up">
          <div className="text-center">
            <p className="text-3xl font-bold" style={{ color: '#1e3a5f' }}>{totalNames}</p>
            <p className="text-gray-500">Total Names</p>
          </div>
        </div>

        <div className="space-y-3 slide-up">
          {!canProceed && (
            <div className="card text-center text-sm text-gray-600">
              {players.length < 4 && (
                <p>Need at least 4 players to start</p>
              )}
              {playersWaiting.length > 0 && (
                <p>Waiting for {playersWaiting.length} player(s) to submit names</p>
              )}
            </div>
          )}

          <button
            onClick={handleProceedToTeams}
            disabled={!canProceed}
            className="btn-primary w-full text-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Set Up Teams
          </button>
        </div>
      </div>
    </div>
  );
}

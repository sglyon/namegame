'use client';

import { useState } from 'react';
import { useGame } from '@/lib/gameContext';

interface JoinGameProps {
  onBack: () => void;
}

export default function JoinGame({ onBack }: JoinGameProps) {
  const { joinGame, loading, error } = useGame();
  const [gameCode, setGameCode] = useState('');
  const [playerName, setPlayerName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameCode.trim() || !playerName.trim()) return;
    await joinGame(gameCode.trim().toUpperCase(), playerName.trim());
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    setGameCode(value);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 100%)' }}>
      <div className="card w-full max-w-md slide-up">
        <button
          onClick={onBack}
          className="text-navy-dark mb-4 hover:underline"
        >
          &larr; Back
        </button>

        <h2 className="text-3xl font-bold text-center mb-6" style={{ color: '#1e3a5f' }}>
          Join Game
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: '#1e3a5f' }}>
              Game Code
            </label>
            <input
              type="text"
              className="input text-center text-3xl font-bold tracking-widest"
              style={{ letterSpacing: '0.5em' }}
              placeholder="ABCD"
              value={gameCode}
              onChange={handleCodeChange}
              maxLength={4}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: '#1e3a5f' }}>
              Your Name
            </label>
            <input
              type="text"
              className="input"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || gameCode.length !== 4 || !playerName.trim()}
            className="btn-primary w-full text-lg"
          >
            {loading ? 'Joining...' : 'Join Game'}
          </button>
        </form>
      </div>
    </div>
  );
}

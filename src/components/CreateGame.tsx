'use client';

import { useState } from 'react';
import { useGame } from '@/lib/gameContext';

interface CreateGameProps {
  onBack: () => void;
}

export default function CreateGame({ onBack }: CreateGameProps) {
  const { createGame, loading, error } = useGame();
  const [creatorName, setCreatorName] = useState('');
  const [minNames, setMinNames] = useState(3);
  const [maxNames, setMaxNames] = useState(5);
  const [turnDuration, setTurnDuration] = useState(60);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creatorName.trim()) return;
    await createGame(minNames, maxNames, turnDuration, creatorName.trim());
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
          Create Game
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: '#1e3a5f' }}>
              Your Name
            </label>
            <input
              type="text"
              className="input"
              placeholder="Enter your name"
              value={creatorName}
              onChange={(e) => setCreatorName(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: '#1e3a5f' }}>
                Min Names
              </label>
              <select
                className="input"
                value={minNames}
                onChange={(e) => setMinNames(Number(e.target.value))}
              >
                {[3, 4, 5, 6, 7].map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: '#1e3a5f' }}>
                Max Names
              </label>
              <select
                className="input"
                value={maxNames}
                onChange={(e) => setMaxNames(Number(e.target.value))}
              >
                {[3, 4, 5, 6, 7].map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: '#1e3a5f' }}>
              Turn Duration (seconds)
            </label>
            <select
              className="input"
              value={turnDuration}
              onChange={(e) => setTurnDuration(Number(e.target.value))}
            >
              <option value={30}>30 seconds</option>
              <option value={45}>45 seconds</option>
              <option value={60}>60 seconds</option>
              <option value={90}>90 seconds</option>
              <option value={120}>2 minutes</option>
            </select>
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !creatorName.trim()}
            className="btn-primary w-full text-lg"
          >
            {loading ? 'Creating...' : 'Create Game'}
          </button>
        </form>
      </div>
    </div>
  );
}

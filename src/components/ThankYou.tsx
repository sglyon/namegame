'use client';

import { useState } from 'react';
import { useGame } from '@/lib/gameContext';

interface ThankYouProps {
  showAddPlayer?: boolean;
  message?: string;
}

export default function ThankYou({ showAddPlayer = true, message }: ThankYouProps) {
  const { game, currentPlayer, addPlayerFromSameDevice } = useGame();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [adding, setAdding] = useState(false);

  if (!game || !currentPlayer) return null;

  const handleAddPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayerName.trim()) return;

    setAdding(true);
    await addPlayerFromSameDevice(newPlayerName.trim());
    setAdding(false);
    setNewPlayerName('');
    setShowAddForm(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 100%)' }}>
      <div className="card w-full max-w-md text-center slide-up">
        <div className="text-6xl mb-4">
          {message ? '...' : '...'}
        </div>
        <h2 className="text-2xl font-bold mb-2" style={{ color: '#1e3a5f' }}>
          {message || 'Thanks!'}
        </h2>
        {!message && (
          <p className="text-gray-600 mb-6">
            Your names have been submitted. Waiting for the game to start...
          </p>
        )}

        {showAddPlayer && (
          <>
            {!showAddForm ? (
              <button
                onClick={() => setShowAddForm(true)}
                className="btn-secondary w-full"
              >
                Add Another Player
              </button>
            ) : (
              <form onSubmit={handleAddPlayer} className="space-y-4">
                <p className="text-sm text-gray-600">
                  Want to add a player without their own device? (Great for kids!)
                </p>
                <input
                  type="text"
                  className="input"
                  placeholder="Player name"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  required
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="btn-outline flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={adding || !newPlayerName.trim()}
                    className="btn-primary flex-1"
                  >
                    {adding ? 'Adding...' : 'Add'}
                  </button>
                </div>
              </form>
            )}
          </>
        )}

        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-500">Game Code</p>
          <p className="game-code text-2xl">{game.code}</p>
        </div>
      </div>
    </div>
  );
}

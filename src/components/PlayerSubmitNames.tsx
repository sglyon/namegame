'use client';

import { useState } from 'react';
import { useGame } from '@/lib/gameContext';

export default function PlayerSubmitNames() {
  const { game, currentPlayer, submitNames } = useGame();
  const [names, setNames] = useState<string[]>(['']);
  const [submitting, setSubmitting] = useState(false);

  if (!game || !currentPlayer) return null;

  const minNames = game.minNames;
  const maxNames = game.maxNames;

  const handleNameChange = (index: number, value: string) => {
    const newNames = [...names];
    newNames[index] = value;
    setNames(newNames);
  };

  const addNameField = () => {
    if (names.length < maxNames) {
      setNames([...names, '']);
    }
  };

  const removeNameField = (index: number) => {
    if (names.length > 1) {
      setNames(names.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validNames = names.filter(n => n.trim()).map(n => n.trim());
    if (validNames.length < minNames) return;

    setSubmitting(true);
    await submitNames(currentPlayer.id, validNames);
    setSubmitting(false);
  };

  const validNamesCount = names.filter(n => n.trim()).length;
  const canSubmit = validNamesCount >= minNames && validNamesCount <= maxNames;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 100%)' }}>
      <div className="card w-full max-w-md slide-up">
        <h2 className="text-2xl font-bold text-center mb-2" style={{ color: '#1e3a5f' }}>
          Hey {currentPlayer.name}!
        </h2>
        <p className="text-center text-gray-600 mb-6">
          Add {minNames}-{maxNames} names for the game
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {names.map((name, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                className="input flex-1"
                placeholder={`Name ${index + 1}`}
                value={name}
                onChange={(e) => handleNameChange(index, e.target.value)}
              />
              {names.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeNameField(index)}
                  className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg"
                >
                  X
                </button>
              )}
            </div>
          ))}

          {names.length < maxNames && (
            <button
              type="button"
              onClick={addNameField}
              className="btn-outline w-full"
            >
              + Add Another Name
            </button>
          )}

          <div className="text-center text-sm text-gray-500">
            {validNamesCount} of {minNames}-{maxNames} names
          </div>

          <button
            type="submit"
            disabled={!canSubmit || submitting}
            className="btn-primary w-full text-lg"
          >
            {submitting ? 'Submitting...' : 'Submit Names'}
          </button>
        </form>
      </div>
    </div>
  );
}

'use client';

import { useGame } from '@/lib/gameContext';
import { useEffect, useState } from 'react';

export default function GameOver() {
  const { game, players } = useGame();
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  if (!game) return null;

  const teamAWon = game.teamAScore > game.teamBScore;
  const tied = game.teamAScore === game.teamBScore;
  const teamAPlayers = players.filter(p => p.team === 'A');
  const teamBPlayers = players.filter(p => p.team === 'B');

  const winningTeam = tied ? null : teamAWon ? 'Blue' : 'Red';
  const winningPlayers = tied ? [] : teamAWon ? teamAPlayers : teamBPlayers;

  const handlePlayAgain = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 100%)' }}>
      {/* Confetti effect */}
      {showConfetti && (
        <div className="confetti">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                fontSize: `${Math.random() * 20 + 10}px`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${Math.random() * 2 + 1}s`,
              }}
            >
              {['*', '+', 'o', '*'][Math.floor(Math.random() * 4)]}
            </div>
          ))}
        </div>
      )}

      <div className="w-full max-w-md text-center">
        <div className="slide-up">
          <h1 className="text-5xl font-extrabold text-white mb-4">
            Game Over!
          </h1>

          {tied ? (
            <div className="card mb-8 py-8" style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)' }}>
              <p className="text-3xl font-bold" style={{ color: '#1e3a5f' }}>
                It&apos;s a Tie!
              </p>
              <p className="text-6xl font-extrabold mt-4" style={{ color: '#1e3a5f' }}>
                {game.teamAScore} - {game.teamBScore}
              </p>
            </div>
          ) : (
            <div
              className="card mb-8 py-8"
              style={{
                background: winningTeam === 'Blue'
                  ? 'linear-gradient(135deg, #60a5fa, #3b82f6)'
                  : 'linear-gradient(135deg, #f87171, #ef4444)'
              }}
            >
              <p className="text-white text-2xl mb-2">Winner!</p>
              <p className="text-white text-4xl font-extrabold">
                Team {winningTeam}!
              </p>
              <p className="text-white text-6xl font-extrabold mt-4">
                {Math.max(game.teamAScore, game.teamBScore)}
              </p>
              <p className="text-white/80 mt-2">
                vs {Math.min(game.teamAScore, game.teamBScore)}
              </p>
            </div>
          )}

          {/* Winner names */}
          {!tied && (
            <div className="card mb-8 slide-up">
              <h3 className="text-lg font-semibold mb-3" style={{ color: '#1e3a5f' }}>
                Champions
              </h3>
              <div className="flex flex-wrap justify-center gap-2">
                {winningPlayers.map(p => (
                  <span
                    key={p.id}
                    className="px-4 py-2 rounded-full text-white font-medium"
                    style={{
                      background: winningTeam === 'Blue' ? '#3b82f6' : '#ef4444'
                    }}
                  >
                    {p.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Final scores breakdown */}
          <div className="grid grid-cols-2 gap-4 mb-8 slide-up">
            <div className="card text-center" style={{ background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)' }}>
              <p className="font-bold text-lg" style={{ color: '#1e3a5f' }}>Team Blue</p>
              <p className="text-3xl font-extrabold" style={{ color: '#1e3a5f' }}>
                {game.teamAScore}
              </p>
              <div className="text-sm text-gray-600 mt-2">
                {teamAPlayers.map(p => p.name).join(', ')}
              </div>
            </div>

            <div className="card text-center" style={{ background: 'linear-gradient(135deg, #fee2e2, #fecaca)' }}>
              <p className="font-bold text-lg" style={{ color: '#1e3a5f' }}>Team Red</p>
              <p className="text-3xl font-extrabold" style={{ color: '#1e3a5f' }}>
                {game.teamBScore}
              </p>
              <div className="text-sm text-gray-600 mt-2">
                {teamBPlayers.map(p => p.name).join(', ')}
              </div>
            </div>
          </div>

          <button
            onClick={handlePlayAgain}
            className="btn-primary w-full text-xl py-4 bounce-in"
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}

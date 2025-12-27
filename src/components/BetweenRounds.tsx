'use client';

import { useGame } from '@/lib/gameContext';

export default function BetweenRounds() {
  const { game, startNextRound } = useGame();

  if (!game) return null;

  const getRoundDescription = (round: number) => {
    switch (round) {
      case 1: return 'Describe it! (any words)';
      case 2: return 'One word only!';
      case 3: return 'Act it out! (no words)';
      default: return '';
    }
  };

  const nextRound = game.currentRound + 1;
  const teamAWinning = game.teamAScore > game.teamBScore;
  const tied = game.teamAScore === game.teamBScore;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 100%)' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8 slide-up">
          <h1 className="text-4xl font-bold text-white mb-2">
            Round {game.currentRound} Complete!
          </h1>
          <p className="text-white/70">
            {getRoundDescription(game.currentRound)}
          </p>
        </div>

        {/* Scores */}
        <div className="grid grid-cols-2 gap-4 mb-8 slide-up">
          <div
            className="card text-center"
            style={{
              background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
              border: teamAWinning ? '4px solid #ffc857' : 'none'
            }}
          >
            <p className="text-navy font-bold text-xl mb-2">Team Blue</p>
            <p className="text-4xl font-extrabold" style={{ color: '#1e3a5f' }}>
              {game.teamAScore}
            </p>
            {teamAWinning && !tied && (
              <p className="text-green-600 font-medium mt-2">Leading!</p>
            )}
          </div>

          <div
            className="card text-center"
            style={{
              background: 'linear-gradient(135deg, #fee2e2, #fecaca)',
              border: !teamAWinning && !tied ? '4px solid #ffc857' : 'none'
            }}
          >
            <p className="text-navy font-bold text-xl mb-2">Team Red</p>
            <p className="text-4xl font-extrabold" style={{ color: '#1e3a5f' }}>
              {game.teamBScore}
            </p>
            {!teamAWinning && !tied && (
              <p className="text-green-600 font-medium mt-2">Leading!</p>
            )}
          </div>
        </div>

        {tied && (
          <div className="card text-center mb-8 slide-up" style={{ background: '#fef3c7' }}>
            <p className="text-xl font-bold" style={{ color: '#1e3a5f' }}>
              It&apos;s a tie!
            </p>
          </div>
        )}

        {/* Next round info */}
        <div className="card text-center mb-8 slide-up">
          <h2 className="text-2xl font-bold mb-2" style={{ color: '#1e3a5f' }}>
            Up Next: Round {nextRound}
          </h2>
          <p className="text-xl font-semibold" style={{ color: '#ffc857' }}>
            {getRoundDescription(nextRound)}
          </p>
          <p className="text-gray-600 mt-2">
            {game.currentTeam === 'A' ? 'Team Blue' : 'Team Red'} continues!
          </p>
        </div>

        <button
          onClick={startNextRound}
          className="btn-primary w-full text-2xl py-6 bounce-in"
        >
          Start Round {nextRound}!
        </button>
      </div>
    </div>
  );
}

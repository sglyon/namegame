'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useGame } from '@/lib/gameContext';

export default function GamePlay() {
  const { game, players, nextName, skipName, endTurn } = useGame();
  const [timeLeft, setTimeLeft] = useState(game?.turnTimeRemaining || 60);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const playBeep = useCallback((frequency: number = 800, duration: number = 150) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';
      gainNode.gain.value = 0.3;

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration / 1000);
    } catch {
      // Audio not supported
    }
  }, []);

  const handleTimeUp = useCallback(async () => {
    playBeep(400, 500);
    await endTurn();
    setTimeLeft(game?.turnDuration || 60);
    setIsPaused(true);
  }, [endTurn, game?.turnDuration, playBeep]);

  useEffect(() => {
    if (isPaused) return;

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleTimeUp();
          return game?.turnDuration || 60;
        }
        if (prev <= 5) {
          playBeep(600, 100);
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, handleTimeUp, playBeep, game?.turnDuration]);

  useEffect(() => {
    if (game?.turnTimeRemaining) {
      setTimeLeft(game.turnTimeRemaining);
    }
  }, [game?.turnTimeRemaining]);

  if (!game) return null;

  const currentName = game.namesPool[game.currentNameIndex];
  const teamAPlayers = players.filter(p => p.team === 'A');
  const teamBPlayers = players.filter(p => p.team === 'B');

  const currentTeamSkips = game.currentTeam === 'A' ? game.skipsUsedTeamA : game.skipsUsedTeamB;
  const canSkip = currentTeamSkips < 1;

  const handleCorrect = async () => {
    playBeep(1000, 100);
    await nextName(true);
  };

  const handleSkip = async () => {
    if (!canSkip) return;
    playBeep(300, 100);
    await skipName();
  };

  const handleStartTurn = () => {
    setIsPaused(false);
  };

  const timerClass = timeLeft <= 5 ? 'danger' : timeLeft <= 15 ? 'warning' : '';
  const progressPercent = (timeLeft / (game.turnDuration || 60)) * 100;

  const getRoundDescription = () => {
    switch (game.currentRound) {
      case 1: return 'Describe it! (any words)';
      case 2: return 'One word only!';
      case 3: return 'Act it out! (no words)';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen flex flex-col p-4" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 100%)' }}>
      {/* Header with scores */}
      <div className="flex justify-between items-center mb-4">
        <div className="text-center p-3 rounded-xl" style={{ background: 'linear-gradient(135deg, #60a5fa, #3b82f6)' }}>
          <p className="text-white text-sm font-medium">Team Blue</p>
          <p className="text-white text-3xl font-bold">{game.teamAScore}</p>
        </div>

        <div className="text-center">
          <p className="text-white/70 text-sm">Round {game.currentRound}/3</p>
          <p className="text-gold text-lg font-bold">{getRoundDescription()}</p>
        </div>

        <div className="text-center p-3 rounded-xl" style={{ background: 'linear-gradient(135deg, #f87171, #ef4444)' }}>
          <p className="text-white text-sm font-medium">Team Red</p>
          <p className="text-white text-3xl font-bold">{game.teamBScore}</p>
        </div>
      </div>

      {/* Current team indicator */}
      <div
        className="text-center py-2 rounded-xl mb-4"
        style={{
          background: game.currentTeam === 'A'
            ? 'linear-gradient(135deg, #60a5fa, #3b82f6)'
            : 'linear-gradient(135deg, #f87171, #ef4444)'
        }}
      >
        <p className="text-white text-xl font-bold">
          {game.currentTeam === 'A' ? 'Team Blue' : 'Team Red'}&apos;s Turn
        </p>
        <p className="text-white/80 text-sm">
          This turn: {game.currentTurnScore} point{game.currentTurnScore !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Timer */}
      <div className="text-center mb-4">
        <div className={`timer ${timerClass}`} style={{ color: timeLeft > 15 ? '#ffc857' : undefined }}>
          {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
          <div
            className="h-2 rounded-full transition-all duration-1000"
            style={{
              width: `${progressPercent}%`,
              background: timeLeft <= 5 ? '#ef4444' : timeLeft <= 15 ? '#f59e0b' : '#ffc857'
            }}
          />
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col justify-center items-center">
        {isPaused ? (
          <div className="card text-center w-full max-w-md bounce-in">
            <h2 className="text-2xl font-bold mb-4" style={{ color: '#1e3a5f' }}>
              {game.currentTeam === 'A' ? 'Team Blue' : 'Team Red'}&apos;s Turn!
            </h2>
            <p className="text-gray-600 mb-6">
              {game.currentTeam === 'A'
                ? teamAPlayers.map(p => p.name).join(', ')
                : teamBPlayers.map(p => p.name).join(', ')}
            </p>
            <button
              onClick={handleStartTurn}
              className="btn-primary text-2xl w-full py-6"
            >
              Start Turn
            </button>
          </div>
        ) : (
          <>
            {/* Name display */}
            <div className="name-display w-full max-w-md mb-8 bounce-in">
              {currentName}
            </div>

            {/* Action buttons */}
            <div className="flex gap-4 w-full max-w-md">
              <button
                onClick={handleSkip}
                disabled={!canSkip}
                className="btn-skip flex-1 text-xl py-6"
              >
                Skip
                {!canSkip && <span className="block text-sm">(used)</span>}
              </button>
              <button
                onClick={handleCorrect}
                className="btn-success flex-1 text-xl py-6"
              >
                Got it!
              </button>
            </div>
          </>
        )}
      </div>

      {/* Names remaining */}
      <div className="text-center mt-4">
        <p className="text-white/70">
          {game.namesPool.length - game.currentNameIndex} names remaining
        </p>
      </div>
    </div>
  );
}

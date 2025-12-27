'use client';

import { useState } from 'react';
import { useGame } from '@/lib/gameContext';

export default function TeamSetup() {
  const { game, players, assignTeams, randomizeTeams, startGame } = useGame();
  const [assignments, setAssignments] = useState<Record<string, 'A' | 'B' | null>>(() => {
    const initial: Record<string, 'A' | 'B' | null> = {};
    players.forEach(p => {
      initial[p.id] = p.team || null;
    });
    return initial;
  });

  if (!game) return null;

  const teamA = players.filter(p => assignments[p.id] === 'A');
  const teamB = players.filter(p => assignments[p.id] === 'B');
  const unassigned = players.filter(p => !assignments[p.id]);

  const handleToggleTeam = (playerId: string) => {
    setAssignments(prev => {
      const current = prev[playerId];
      const next = current === null ? 'A' : current === 'A' ? 'B' : null;
      return { ...prev, [playerId]: next };
    });
  };

  const handleRandomize = async () => {
    await randomizeTeams();
    // Update local state after randomization
    const newAssignments: Record<string, 'A' | 'B' | null> = {};
    const shuffled = [...players].sort(() => Math.random() - 0.5);
    const half = Math.ceil(shuffled.length / 2);
    shuffled.forEach((p, i) => {
      newAssignments[p.id] = i < half ? 'A' : 'B';
    });
    setAssignments(newAssignments);
  };

  const handleSaveAndStart = async () => {
    const assignmentsList = Object.entries(assignments)
      .filter(([, team]) => team !== null)
      .map(([playerId, team]) => ({ playerId, team: team as 'A' | 'B' }));

    await assignTeams(assignmentsList);
    await startGame();
  };

  const allAssigned = unassigned.length === 0;
  const teamsBalanced = Math.abs(teamA.length - teamB.length) <= 1;
  const canStart = allAssigned && teamsBalanced && teamA.length >= 2 && teamB.length >= 2;

  return (
    <div className="min-h-screen flex flex-col items-center p-6" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 100%)' }}>
      <div className="w-full max-w-lg">
        <h1 className="text-4xl font-bold text-white text-center mb-8 slide-up">
          Team Setup
        </h1>

        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* Team A */}
          <div className="card slide-up" style={{ background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)' }}>
            <h3 className="text-xl font-bold text-center mb-4" style={{ color: '#1e3a5f' }}>
              Team Blue
            </h3>
            <div className="space-y-2 min-h-[100px]">
              {teamA.map(p => (
                <div
                  key={p.id}
                  onClick={() => handleToggleTeam(p.id)}
                  className="p-2 bg-white/50 rounded-lg text-center cursor-pointer hover:bg-white/70"
                >
                  {p.name}
                </div>
              ))}
            </div>
            <p className="text-center text-sm mt-2 text-gray-600">
              {teamA.length} player(s)
            </p>
          </div>

          {/* Team B */}
          <div className="card slide-up" style={{ background: 'linear-gradient(135deg, #fee2e2, #fecaca)' }}>
            <h3 className="text-xl font-bold text-center mb-4" style={{ color: '#1e3a5f' }}>
              Team Red
            </h3>
            <div className="space-y-2 min-h-[100px]">
              {teamB.map(p => (
                <div
                  key={p.id}
                  onClick={() => handleToggleTeam(p.id)}
                  className="p-2 bg-white/50 rounded-lg text-center cursor-pointer hover:bg-white/70"
                >
                  {p.name}
                </div>
              ))}
            </div>
            <p className="text-center text-sm mt-2 text-gray-600">
              {teamB.length} player(s)
            </p>
          </div>
        </div>

        {/* Unassigned */}
        {unassigned.length > 0 && (
          <div className="card mb-6 slide-up">
            <h3 className="text-lg font-semibold mb-3" style={{ color: '#1e3a5f' }}>
              Unassigned
            </h3>
            <div className="flex flex-wrap gap-2">
              {unassigned.map(p => (
                <button
                  key={p.id}
                  onClick={() => handleToggleTeam(p.id)}
                  className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  {p.name}
                </button>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Tap a name to assign to Team Blue, tap again for Team Red
            </p>
          </div>
        )}

        <div className="space-y-3 slide-up">
          <button
            onClick={handleRandomize}
            className="btn-outline w-full"
            style={{ borderColor: 'white', color: 'white' }}
          >
            Randomize Teams
          </button>

          {!canStart && (
            <div className="card text-center text-sm text-gray-600">
              {!allAssigned && <p>Assign all players to teams</p>}
              {allAssigned && !teamsBalanced && <p>Teams must be balanced</p>}
              {allAssigned && teamsBalanced && (teamA.length < 2 || teamB.length < 2) && (
                <p>Each team needs at least 2 players</p>
              )}
            </div>
          )}

          <button
            onClick={handleSaveAndStart}
            disabled={!canStart}
            className="btn-primary w-full text-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Start Game!
          </button>
        </div>
      </div>
    </div>
  );
}

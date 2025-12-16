import { useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

const baseCharacters = ['Hostage', 'Agent', 'Civilian'];
const advancedCharacters = ['Spy', 'Bomb', 'Guard'];

export default function Game() {
  const location = useLocation();
  const { addAdvanced, playerName } = location.state || {};
  const [players, setPlayers] = useState<string[]>([]);
  const [characters, setCharacters] = useState<string[]>([]);
  const [assignments, setAssignments] = useState<Record<string, string>>({});

  useEffect(() => {
    // Demo: simulate players array, including self (playerName)
    setPlayers(['Alice', 'Bob', playerName || 'You']);
  }, [playerName]);

  function startGame() {
    const characterPool = addAdvanced
      ? [...baseCharacters, ...advancedCharacters]
      : baseCharacters;

    const assigned: Record<string, string> = {};
    const shuffled = [...characterPool].sort(() => Math.random() - 0.5);

    players.forEach((player, index) => {
      assigned[player] = shuffled[index % shuffled.length];
    });

    setAssignments(assigned);
  }

  return (
    <div>
      <h2>Room Game</h2>
      <button onClick={startGame}>Assign Characters</button>
      <ul>
        {players.map((p) => (
          <li key={p}>
            {p}: {assignments[p]}
          </li>
        ))}
      </ul>
    </div>
  );
}

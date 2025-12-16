import GameBackground from '@components/GameBackground';
import RoleComponent from '@components/Role';
import { useGameWebSocket } from '@context/GameWebSocketProvider';
import { Activity, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styles from './PlayerHub.module.scss';
import Game from './Game';

export default function PlayerHub() {
  const { connected, sendMessage, messages, player, players, role } =
    useGameWebSocket();
  const { roomId } = useParams<{ roomId: string }>();
  const [name, setName] = useState('');

  const [state, setState] = useState<'loading' | 'error' | 'joined' | null>(
    'joined'
  );
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const params = useParams();

  const inputRef = useRef<HTMLInputElement>(null);

  // useEffect(() => {}, [connected, roomId, name, sendMessage]);

  function updateName() {
    if (connected && player) {
      sendMessage({
        type: 'update-player',
        payload: { roomId, playerId: player.id, playerName: name },
      });
    }
    // TODO: Send join request to backend or update local state
    // navigate(`/game/${roomId}`, { state: { playerName: name } });
  }
  useEffect(() => {
    if (connected && !player && !isLoading) {
      // setError(null);
      setIsLoading(true);
      const paramRoomId = params['roomId'];
      sendMessage({ type: 'join-room', payload: { roomId: paramRoomId } });

      // alert('Not connected!');
    }
  }, [connected, player, sendMessage, params, isLoading]);

  useEffect(() => {
    if (player && inputRef && inputRef.current) {
      inputRef.current.value = player.name;
    }
  }, [player, inputRef]);

  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    if (!lastMsg) return;

    switch (lastMsg.type) {
      case 'joined-room':
        console.log('Joined room:', lastMsg.roomId);
        setState('joined');
        setIsLoading(false);
        break;
      case 'error':
        alert('Error from server: ' + lastMsg.message);
        setState('error');
        navigate('/');
        setIsLoading(false);
        break;
      default:
        break;
    }
  }, [messages, navigate]);

  return (
    <>
      <Activity mode={role ? 'visible' : 'hidden'}>
        <Game />
      </Activity>
      <Activity mode={!role ? 'visible' : 'hidden'}>
        <GameBackground>
          <div className={styles.playerHub}>
            <div className={styles.playerMain}>
              <Activity mode={state === 'joined' ? 'visible' : 'hidden'}>
                {/* <h2>Joined Room: {roomId}</h2>
              <p>Players: {players.length}</p> */}

                <ul className={styles.playerList}>
                  {players.map((player) => (
                    <li className={styles.player} key={player.id}>
                      {player.name}
                    </li>
                  ))}
                </ul>

                <Activity mode={role === null ? 'visible' : 'hidden'}>
                  <p>Wait game start...</p>
                </Activity>
                <Activity mode={role !== null ? 'visible' : 'hidden'}>
                  {role && <RoleComponent />}
                </Activity>
              </Activity>
            </div>

            <div className={styles.inputWrapper}>
              <input
                className={styles.input}
                ref={inputRef}
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => updateName()}
              />
            </div>
          </div>
        </GameBackground>
      </Activity>
    </>
  );
}

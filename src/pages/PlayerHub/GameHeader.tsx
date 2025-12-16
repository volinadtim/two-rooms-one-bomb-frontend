import RoleComponent from '@components/Role';
import { useGameWebSocket } from '@context/GameWebSocketProvider';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styles from './GameHeader.module.scss';

export default function GameHeader() {
  const { connected, sendMessage, messages, player, role, timer, round, setup } =
    useGameWebSocket();

  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  // const [timer, setTimer] = useState(false);
  const params = useParams();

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
    const lastMsg = messages[messages.length - 1];
    if (!lastMsg) return;

    switch (lastMsg.type) {
      case 'joined-room':
        console.log('Joined room:', lastMsg.roomId);
        // setIsLoading(false);
        break;
      case 'timer-start': {
        break;
      }
      case 'error':
        alert('Error from server: ' + lastMsg.message);
        // setState('error');
        navigate('/');
        setIsLoading(false);
        break;
      default:
        break;
    }
  }, [messages, navigate]);

  function startTimer() {
    sendMessage({ type: 'start-timer', payload: {} });
  }

  if (!role) {
    return 'game not started!';
  }

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <div className={styles.round}>
          {round.number}/{setup && setup.rounds.length}
        </div>
        <div className={styles.hostages}>
          {new Array(round.hostages).fill(0).map((_, i) => (
            <svg
              className={styles.hostage}
              key={i}
              viewBox="0 0 22 42"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M11.0122 28L1.01221 42H21.0122L11.0122 28Z" />
              <circle cx="11" cy="11" r="8" />
            </svg>
          ))}
        </div>
      </div>
      <div className={styles.middle}>
        <div className={styles.timer}>{timer}</div>
      </div>
      <div className={styles.right}>
        <button onClick={() => startTimer()}>✓</button>
      </div>
    </header>
  );
}

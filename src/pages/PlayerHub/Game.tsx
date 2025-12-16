import RoleComponent from '@components/Role';
import { useGameWebSocket } from '@context/GameWebSocketProvider';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styles from './Game.module.scss';
import GameHeader from './GameHeader';

export default function Game() {
  const { connected, sendMessage, messages, player, role } = useGameWebSocket();

  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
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

  if (!role) {
    return 'game not started!';
  }

  return (
    <div className={styles.game}>
      <GameHeader />
      <main className={styles.main}>
        <RoleComponent />
      </main>
    </div>
  );
}

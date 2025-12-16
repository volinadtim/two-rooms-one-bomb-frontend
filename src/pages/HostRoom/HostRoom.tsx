import RoleComponent from '@components/Role';
import { useGameWebSocket } from '@context/GameWebSocketProvider';
import type { CardRole } from '@models/Card';
import { QRCodeSVG } from 'qrcode.react';
import { Activity, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './hostRoom.module.scss';
import GameBackground from '@components/GameBackground';
import FollowButton from '@components/FollowButton';
import CopyLink from '@components/CopyLink';

function HostRoom() {
  const [canStart, setCanStart] = useState(false);
  const [addAdvanced, setAddAdvanced] = useState(false);
  const [hostIsPlaying, setHostIsPlaying] = useState(false);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [players, setPlayers] = useState<{ id: number; name: string }[]>([]);
  const [playerName, setPlayerName] = useState('');
  const [gameState, setGameState] = useState<'wait' | 'started'>('wait');
  const [role, setRole] = useState<CardRole | null>(null);
  const { t } = useTranslation();

  const { connected, messages, sendMessage, clearMessages } =
    useGameWebSocket();

  useEffect(() => {
    clearMessages();
  }, [clearMessages]);

  useEffect(() => {
    setCanStart(players.length >= 3);
  }, [players]);

  // Handle messages for room-created, players-update, etc.
  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    if (!lastMsg) {
      return;
    }

    switch (lastMsg.type) {
      case 'room-created':
        console.log('Room created with ID:', lastMsg.roomId);
        setRoomId(lastMsg.roomId);
        break;
      case 'players-update':
        setPlayers(lastMsg.players);
        console.log('Players in room:', lastMsg.players);
        break;
      case 'game-started':
        setGameState('started');
        console.log('Game has started');
        break;
      case 'secret-role':
        alert(`Your secret role is: ${lastMsg.role}`);
        setRole(lastMsg.role);
        break;
      case 'error':
        // alert('Error from server: ' + lastMsg.message);
        break;
      default:
        break;
    }
  }, [messages]);

  const createRoom = () => {
    const payload = {
      advanced: addAdvanced,
      playerName: hostIsPlaying ? playerName : null,
    };
    sendMessage({ type: 'create-room', payload });
  };

  const startGame = () => {
    sendMessage({ type: 'start-game' });
  };

  const restartGame = () => {
    sendMessage({ type: 'restart-game' });
  };

  const stopGame = () => {
    setGameState('wait');
    sendMessage({ type: 'stop-game' });
  };

  return (
    <div className={styles.hostRoom}>
      <GameBackground>
        <div className={styles.container}>
          <div className={styles.grow}></div>
          <Activity mode={!roomId ? 'visible' : 'hidden'}>
            {!roomId}
            <p>WebSocket Connected: {connected ? 'Yes' : 'No'}</p>

            <label>
              <input
                type="checkbox"
                checked={addAdvanced}
                onChange={(e) => setAddAdvanced(e.target.checked)}
              />
              Add advanced characters
            </label>

            <label>
              <input
                type="checkbox"
                checked={hostIsPlaying}
                onChange={(e) => setHostIsPlaying(e.target.checked)}
              />
              Я тоже играю
            </label>

            {hostIsPlaying && (
              <input
                type="text"
                placeholder="Имя игрока"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={6}
              />
            )}

            <FollowButton onClick={createRoom} disabled={!connected}>
              {t('host.createRoom')}
            </FollowButton>
          </Activity>

          <Activity mode={roomId ? 'visible' : 'hidden'}>
            <h2 className={styles.roomIdText}>{t('host.roomId')}</h2>
            <h2 className={styles.roomId}>{roomId}</h2>
            <div className={styles.qrCodeWrapper}>
              <div className={styles.qrCodeParent}>
                <QRCodeSVG
                  className={styles.qrCode}
                  value={`${window.location.origin}/room/${roomId}`}
                />
              </div>
            </div>

            <CopyLink textToCopy={`${window.location.origin}/room/${roomId}`} />

            <p>Игроков: {players.length}</p>

            <ul>
              {players.map((player) => (
                <li key={player.id}>{player.name}</li>
              ))}
            </ul>

            <Activity mode={gameState === 'wait' ? 'visible' : 'hidden'}>
              <FollowButton
                onClick={startGame}
                disabled={!connected || !canStart}
              >
                {t('host.start')}
              </FollowButton>
            </Activity>
          </Activity>

          <Activity mode={gameState === 'started' ? 'visible' : 'hidden'}>
            Игра началась!
            <FollowButton onClick={restartGame} disabled={!connected}>
              {t('host.restart')}
            </FollowButton>
            <FollowButton onClick={stopGame} disabled={!connected}>
              {t('host.stop')}
            </FollowButton>
            {role && <RoleComponent />}
          </Activity>
          <div className={styles.grow}></div>
        </div>
      </GameBackground>
    </div>
  );
}

export default HostRoom;

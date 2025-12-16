import FollowButton from '@components/FollowButton';
import GameBackground from '@components/GameBackground';
import QRScanner from '@components/QRScanner';
import SecureDigitInput from '@components/SecureDigitInput';
import { useGameWebSocket } from '@context/GameWebSocketProvider';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import styles from './PlayerJoin.module.scss';

export default function PlayerJoin() {
  const { connected, sendMessage, messages, clearMessages } =
    useGameWebSocket();
  const [joinMode, setJoinMode] = useState<'input' | 'camera'>('input');
  const [roomId, setRoomId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<null | string>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();

  function joinRoom() {
    if (isLoading) {
      return;
    }

    if (connected) {
      setError(null);
      setIsLoading(true);
      sendMessage({ type: 'join-room', payload: { roomId } });
    }
    // if (!roomIdInput) {
    //   alert('Enter room ID');
    //   return;
    // }
  }

  useEffect(() => {
    clearMessages();
    setError(null);
  }, [clearMessages]);

  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    if (!lastMsg) {
      setError(null);
      return;
    }

    switch (lastMsg.type) {
      case 'joined-room':
        console.log('Joined room:', lastMsg.roomId);
        setIsLoading(false);
        navigate(`/room/${lastMsg.roomId.toUpperCase()}`);
        setError(null);
        break;
      case 'error':
        setIsLoading(false);
        setError(lastMsg.message);
        break;
      default:
        break;
    }
  }, [messages, navigate]);

  return (
    <GameBackground>
      <div className={styles.playerJoin}>
        <div className={styles.top}>
          <h1 className={styles.title}>
            <span className={styles.titleText}>{t('playerJoin.title')}</span>
            <span className={styles.questionMark}>?</span>
          </h1>
          <p className={styles.subtitle}>{t('playerJoin.subtitle')}</p>
        </div>

        {!connected && <p>not connected...</p>}
        {isLoading && <p>loading...</p>}
        {error && <p>{error}</p>}

        {joinMode === 'input' && (
          <>
            <div className={styles.middle}>
              <SecureDigitInput
                onChange={(e) => {
                  setRoomId(e);
                  setError(null);
                }}
              />
            </div>
            {/* <input
              type="text"
              placeholder="Enter Room ID"
              value={roomIdInput}
              onChange={(e) => setRoomIdInput(e.target.value)}
              maxLength={6}
              /> */}
            <div className={styles.bottom}>
              {roomId.length < 4 && (
                <FollowButton onClick={() => navigate('/')}>
                  {t('playerJoin.home')}
                </FollowButton>
              )}
              {roomId.length === 4 && (
                <FollowButton onClick={joinRoom}>
                  {t('playerJoin.join')}
                </FollowButton>
              )}
              {/* <FollowButton onClick={() => setJoinMode('camera')}>
                Join Room by QR
              </FollowButton> */}
            </div>
          </>
        )}

        {joinMode === 'camera' && (
          <>
            <div>
              <QRScanner />
              {/* Placeholder for QR code scanner */}
              {/* <p>QR Camera scanning not yet implemented</p> */}
            </div>
            <FollowButton onClick={() => setJoinMode('input')}>
              Cancel
            </FollowButton>
          </>
        )}
      </div>
    </GameBackground>
  );
}

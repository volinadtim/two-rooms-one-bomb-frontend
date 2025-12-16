import { COLOR_NAMES } from '@constants/Colors';
import { useGameWebSocket } from '@context/GameWebSocketProvider';
import { Activity, useEffect, useState } from 'react';
import styles from './Role.module.scss';

export default function RoleComponent() {
  const [viewedAtLeastOnce, setViewedAtLeastOnce] = useState(false);

  const [state, setState] = useState<
    'hidden' | 'showColor' | 'showFull' | 'prompt'
  >('hidden');
  const { role, messages } = useGameWebSocket();

  // Handle messages for room-created, players-update, etc.
  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    if (!lastMsg) {
      return;
    }

    switch (lastMsg.type) {
      case 'secret-role':
        setViewedAtLeastOnce(false);
        setState('hidden');
        break;
      default:
        break;
    }
  }, [messages]);

  function onClick() {
    switch (state) {
      case 'hidden': {
        if (!viewedAtLeastOnce) {
          setViewedAtLeastOnce(true);
          showFull();
          return;
        }

        promptShow();

        break;
      }
      case 'showColor':
      case 'showFull':
        setState('hidden');
        break;
    }
  }

  function promptShow() {
    setState('prompt');
  }

  function showColor() {
    setState('showColor');
  }

  function showFull() {
    setState('showFull');
  }

  if (!role) return 'role is required';

  return (
    <div className={styles.cardContainer}>
      <div
        className={`${styles.card} ${
          state === 'hidden' || state === 'prompt' ? styles.cardFlipped : ''
        }`}
        onClick={() => onClick()}
      >
        {/* Front side (content) */}
        <div className={styles.cardFront}>
          <Activity mode={state === 'showColor' ? 'visible' : 'hidden'}>
            <p>{COLOR_NAMES[role.color]}</p>
          </Activity>
          <Activity mode={state === 'showFull' ? 'visible' : 'hidden'}>
            <p>{COLOR_NAMES[role.color]}</p>
            {role.name && <p>{role.name}</p>}
            {role.description && <p>{role.description}</p>}
          </Activity>
        </div>

        {/* Back side (buttons) */}
        <div className={styles.cardBack}>
          <Activity mode={state === 'prompt' ? 'visible' : 'hidden'}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                showColor();
              }}
            >
              Показать цвет
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                showFull();
              }}
            >
              Показать всё
            </button>
          </Activity>
        </div>
      </div>
    </div>
  );
}

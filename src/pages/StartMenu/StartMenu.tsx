import FollowButton from '@components/FollowButton';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
// import styles from './StartMenu.module.scss';
import GameBackground from '@components/GameBackground';
import styles from './StartMenu.module.scss';

export default function StartMenu() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  console.log(styles);

  return (
    <GameBackground>
      <div className={styles.startMenu}>
        <div className={styles.top}></div>
        <h1 className={ styles.title }>
          <div className={styles.titleTop}>{t('startMenu.title.part1')}</div>
          <div className={styles.titleBottom}>{t('startMenu.title.part2')}</div>
        </h1>
        <div className={styles.bottom}>
          <div className={styles.buttons}>
            <FollowButton onClick={() => navigate('/create')}>
              {t('startMenu.createRoom')}
            </FollowButton>
            <FollowButton onClick={() => navigate('/join')}>
              {t('startMenu.join')}
            </FollowButton>
          </div>
        </div>
      </div>
    </GameBackground>
  );
}

import React from 'react';
import styles from './GameBackground.module.scss';

interface GameBackgroundProps {
  children: React.ReactNode;
}

const GameBackground: React.FC<GameBackgroundProps> = ({ children }) => {
  return <div className={styles.gameBackground}>{children}</div>;
};

export default GameBackground;

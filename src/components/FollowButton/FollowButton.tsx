import React, { useRef, useEffect, useState } from 'react';
import styles from './FollowButton.module.scss';

interface FollowButtonProps {
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
  intensity?: number;
  scaleFactor?: number;
  onClick?: () => void;
}

const FollowButton: React.FC<FollowButtonProps> = ({
  children,
  disabled = false,
  className = '',
  intensity = 1,
  scaleFactor = 1.04,
  onClick,
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [mouseEvent, setMouseEvent] = useState<MouseEvent>(null);
  const [transform, setTransform] = useState(``);
  const [lastUpdate, setLastUpdate] = useState(Date.now);
  const MIN_VAR = 10;

  useEffect(() => {
    // console.log(Date.now() - lastUpdate);
    if (Date.now() - lastUpdate < MIN_VAR) {
      return;
    }
    if (!mouseEvent) return;
    setLastUpdate(Date.now());

    const button = buttonRef.current;
    const rect = button.getBoundingClientRect();

    const width = document.body.clientWidth;
    const height = document.body.clientHeight;

    // Calculate cursor position relative to button center
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const mouseX = mouseEvent.clientX;
    const mouseY = mouseEvent.clientY;

    // Calculate distance from center (normalized)
    const deltaX = (mouseX - centerX) / (width / 2);
    const deltaY = (mouseY - centerY) / (height / 2);

    // Apply transformations
    const rotateY = deltaX * 10 * intensity; // Rotate around Y axis based on X position
    const rotateX = -deltaY * 10 * intensity; // Rotate around X axis based on Y position

    // Scale effect
    const scale = isHovered ? scaleFactor : 1;

    // Position shift (parallax effect)
    const translateX = deltaX * 5 * intensity;
    const translateY = deltaY * 5 * intensity;

    // button.style.
    const transform = `
      perspective(1000px)
      rotateX(${rotateX}deg)
      rotateY(${rotateY}deg)
      scale(${scale})
      translateX(${translateX}px)
      translateY(${translateY}px)
    `;
    setTransform(transform);

    // Optional: Add shadow direction based on cursor
    const shadowX = -deltaX * 10;
    const shadowY = -deltaY * 10;
    button.style.boxShadow = `
      ${shadowX}px ${shadowY}px 20px rgba(0, 0, 0, 0.3)
    `;
  }, [mouseEvent, intensity, isHovered, scaleFactor]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMouseEvent(e);
    };

    // console.log('addEvent');
    document.addEventListener('mousemove', handleMouseMove);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);
  // }, [isHovered, intensity, scaleFactor]);

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);

    // Reset transformations when mouse leaves
    if (buttonRef.current) {
      buttonRef.current.style.transform = 'none';
      buttonRef.current.style.boxShadow = 'none';
    }
  };

  return (
    <button
      ref={buttonRef}
      className={`cursor-transform-button ${className} ${styles.button}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      disabled={disabled}
      style={{
        transition: 'transform 0.1s ease, box-shadow 0.1s ease',
        transformStyle: 'preserve-3d',
        cursor: 'pointer',
        transform,
      }}
    >
      {children}
    </button>
  );
};

export default FollowButton;

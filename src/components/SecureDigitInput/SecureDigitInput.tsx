import React, { useState, useRef, useEffect, useCallback } from 'react';
import './SecureDigitInput.scss';

interface SecureDigitInputProps {
  length?: number;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  className?: string;
  autoFocus?: boolean;
  disabled?: boolean;
}

const SecureDigitInput: React.FC<SecureDigitInputProps> = ({
  length = 4,
  onChange,
  onComplete,
  className = '',
  autoFocus = false,
  disabled = false,
}) => {
  const [digits, setDigits] = useState<string[]>(Array(length).fill(''));
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Initialize refs array
  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, length);
  }, [length]);

  // Focus the appropriate input
  useEffect(() => {
    if (autoFocus && !disabled) {
      inputRefs.current[focusedIndex]?.focus();
    }
  }, [focusedIndex, autoFocus, disabled]);

  const focusInput = useCallback(
    (index: number) => {
      if (index >= 0 && index < length && !disabled) {
        setFocusedIndex(index);
        inputRefs.current[index]?.focus();
      }
    },
    [length, disabled]
  );

  const handleInputChange = useCallback(
    (index: number, value: string) => {
      if (disabled) return;

      // Only allow digits
      if (/^\d$/.test(value)) {
        const newDigits = [...digits];
        newDigits[index] = value;
        setDigits(newDigits);

        const combinedValue = newDigits.join('');
        onChange?.(combinedValue);

        // Move to next input if available
        if (index < length - 1) {
          focusInput(index + 1);
        }

        // Check if all digits are filled
        if (newDigits.every((digit) => digit !== '') && onComplete) {
          onComplete(combinedValue);
        }
      }
    },
    [digits, length, onChange, onComplete, focusInput, disabled]
  );

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (disabled) return;

      switch (e.key) {
        case 'Backspace': {
          e.preventDefault();
          const newDigits = [...digits];

          if (digits[index] !== '') {
            // Clear current digit
            newDigits[index] = '';
          } else if (index > 0) {
            // Move to previous input and clear that digit
            newDigits[index - 1] = '';
            focusInput(index - 1);
          }

          setDigits(newDigits);
          onChange?.(newDigits.join(''));
          break;
        }

        case 'ArrowLeft': {
          e.preventDefault();
          if (index > 0) {
            focusInput(index - 1);
          }
          break;
        }

        case 'ArrowRight': {
          e.preventDefault();
          if (index < length - 1) {
            focusInput(index + 1);
          }
          break;
        }

        case 'Delete': {
          e.preventDefault();
          const deleteDigits = [...digits];
          deleteDigits[index] = '';
          setDigits(deleteDigits);
          onChange?.(deleteDigits.join(''));
          break;
        }

        case 'a':
        case 'A':
          // Select all - prevent default to avoid selecting individual inputs
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
          }
          break;
      }
    },
    [digits, length, focusInput, onChange, disabled]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement>) => {
      if (disabled) return;

      e.preventDefault();
      const pastedData = e.clipboardData.getData('text');
      const digitsOnly = pastedData.replace(/\D/g, '').slice(0, length);

      if (digitsOnly.length > 0) {
        const newDigits = [...digits];

        // Fill digits starting from focused index
        for (
          let i = 0;
          i < digitsOnly.length && focusedIndex + i < length;
          i++
        ) {
          newDigits[focusedIndex + i] = digitsOnly[i];
        }

        setDigits(newDigits);
        onChange?.(newDigits.join(''));

        // Move focus to next empty input or last input
        const nextEmptyIndex = newDigits.findIndex(
          (digit, idx) => idx >= focusedIndex && digit === ''
        );
        const newFocusIndex =
          nextEmptyIndex === -1 ? length - 1 : nextEmptyIndex;
        focusInput(newFocusIndex);

        // Trigger onComplete if all digits are filled
        if (newDigits.every((digit) => digit !== '') && onComplete) {
          onComplete(newDigits.join(''));
        }
      }
    },
    [digits, length, focusedIndex, onChange, onComplete, focusInput, disabled]
  );

  const handleFocus = useCallback(
    (index: number) => {
      if (!disabled) {
        setFocusedIndex(index);
      }
    },
    [disabled]
  );

  const handleClick = useCallback(
    (index: number) => {
      if (!disabled) {
        focusInput(index);
      }
    },
    [focusInput, disabled]
  );

  // Clear all digits
  const clear = useCallback(() => {
    setDigits(Array(length).fill(''));
    setFocusedIndex(0);
    onChange?.('');
    focusInput(0);
  }, [length, onChange, focusInput]);

  // Expose clear method via ref if needed
  useEffect(() => {
    // You can use forwardRef if you need to expose methods to parent
  }, []);

  return (
    <div
      className={`secure-digit-input ${className} ${
        disabled ? 'disabled' : ''
      }`}
    >
      <div className="digits-container">
        {digits.map((digit, index) => (
          <div
            key={index}
            className={`digit-field ${
              focusedIndex === index ? 'focused' : ''
            } ${digit !== '' ? 'filled' : ''}`}
            onClick={() => handleClick(index)}
          >
            <input
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={digit}
              onChange={(e) => handleInputChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              onFocus={() => handleFocus(index)}
              disabled={disabled}
              className="digit-input"
              autoComplete="one-time-code"
            />
            {/* <span className="digit-display">{digit ? '*' : ''}</span> */}
            <span className="digit-display">{digit ? digit : ''}</span>
            {!digit && <span className="digit-asterisk">*</span>}
          </div>
        ))}
      </div>

      {/* Hidden input for better mobile experience */}
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        className="hidden-input"
        tabIndex={-1}
        onChange={() => {}} // Handled by individual inputs
      />
    </div>
  );
};

export default SecureDigitInput;

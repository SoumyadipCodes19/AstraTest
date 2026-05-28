import React, { useRef } from 'react';
import { Calendar } from 'lucide-react';
import styles from './DueDatePicker.module.css';

interface DueDatePickerProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function DueDatePicker({ value, onChange, error }: DueDatePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleContainerClick = () => {
    inputRef.current?.focus();
    // Use showPicker() if supported to open the date picker
    try {
      inputRef.current?.showPicker();
    } catch (e) {
      // Ignore if not supported
    }
  };

  return (
    <div className={styles.container}>
      <label className={styles.label}>Due Date</label>
      <div 
        className={`${styles.inputContainer} ${error ? styles.errorBorder : ''}`}
        onClick={handleContainerClick}
      >
        <Calendar size={18} className={styles.icon} />
        <input
          ref={inputRef}
          type="date"
          className={styles.input}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          min={new Date().toISOString().split('T')[0]}
        />
      </div>
      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  );
}

import React from 'react';
import styles from './InstructionsField.module.css';

interface InstructionsFieldProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function InstructionsField({ value, onChange, error }: InstructionsFieldProps) {
  return (
    <div className={styles.container}>
      <label className={styles.label}>Additional Instructions (Optional)</label>
      <textarea
        className={`${styles.textarea} ${error ? styles.errorBorder : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="E.g., Focus on recent developments, avoid overly complex calculations..."
        rows={4}
      />
      <div className={styles.footer}>
        {error ? (
          <span className={styles.errorText}>{error}</span>
        ) : (
          <span className={styles.helpText}>Add any specific requirements for the AI to consider</span>
        )}
      </div>
    </div>
  );
}

import React from 'react';
import { QuestionType } from '@/types';
import styles from './QuestionConfig.module.css';

interface QuestionConfigProps {
  selectedTypes: QuestionType[];
  onChange: (types: QuestionType[]) => void;
  error?: string;
}

const QUESTION_TYPES: { id: QuestionType; label: string; desc: string }[] = [
  { id: 'mcq', label: 'Multiple Choice', desc: 'Standard 4-option questions' },
  { id: 'short_answer', label: 'Short Answer', desc: 'Brief written responses (2-3 lines)' },
  { id: 'long_answer', label: 'Long Answer', desc: 'Detailed descriptive answers' },
  { id: 'true_false', label: 'True / False', desc: 'Simple boolean statements' },
];

export function QuestionConfig({ selectedTypes, onChange, error }: QuestionConfigProps) {
  const toggleType = (type: QuestionType) => {
    if (selectedTypes.includes(type)) {
      onChange(selectedTypes.filter((t) => t !== type));
    } else {
      onChange([...selectedTypes, type]);
    }
  };

  return (
    <div className={styles.container}>
      <label className={styles.label}>Question Types</label>
      <div className={styles.grid}>
        {QUESTION_TYPES.map((type) => {
          const isSelected = selectedTypes.includes(type.id);
          return (
            <div 
              key={type.id}
              className={`${styles.card} ${isSelected ? styles.selected : ''}`}
              onClick={() => toggleType(type.id)}
            >
              <div className={styles.checkbox}>
                {isSelected && <div className={styles.checkIcon} />}
              </div>
              <div className={styles.content}>
                <h4 className={styles.title}>{type.label}</h4>
                <p className={styles.desc}>{type.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  );
}

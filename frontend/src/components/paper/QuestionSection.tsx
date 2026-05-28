import React from 'react';
import { PaperSection } from '@/types';
import { QuestionCard } from './QuestionCard';
import styles from './QuestionSection.module.css';

interface QuestionSectionProps {
  section: PaperSection;
  index: number;
}

export function QuestionSection({ section, index }: QuestionSectionProps) {
  const sectionLabel = String.fromCharCode(65 + index); // A, B, C...

  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <h3 className={styles.title}>SECTION {sectionLabel}: {section.title}</h3>
        {section.instruction && (
          <p className={styles.instruction}>{section.instruction}</p>
        )}
      </div>
      
      <div className={styles.questions}>
        {section.questions.map((question) => (
          <QuestionCard key={question.questionNumber} question={question} />
        ))}
      </div>
    </div>
  );
}

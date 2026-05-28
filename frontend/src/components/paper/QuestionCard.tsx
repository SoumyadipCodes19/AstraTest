import React from 'react';
import { Question } from '@/types';
import { DifficultyBadge } from './DifficultyBadge';
import styles from './QuestionCard.module.css';

interface QuestionCardProps {
  question: Question;
}

export function QuestionCard({ question }: QuestionCardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.qNum}>Q{question.questionNumber}.</div>
        <div className={styles.qContent}>
          <p className={styles.text}>{question.text}</p>
          
          {question.type === 'mcq' && question.options && (
            <div className={styles.options}>
              {question.options.map((option, index) => (
                <div key={index} className={styles.option}>
                  <span className={styles.optionLabel}>
                    {String.fromCharCode(97 + index)})
                  </span>
                  <span>{option}</span>
                </div>
              ))}
            </div>
          )}
          
          {question.type === 'true_false' && (
            <div className={styles.options}>
              <div className={styles.option}>a) True</div>
              <div className={styles.option}>b) False</div>
            </div>
          )}
          
          {(question.type === 'short_answer' || question.type === 'long_answer') && (
            <div className={styles.answerSpace} style={{ height: question.type === 'long_answer' ? '120px' : '60px' }}>
              {/* Lines for writing answer */}
            </div>
          )}
        </div>
        <div className={styles.meta}>
          <div className={styles.marks}>[{question.marks} {question.marks === 1 ? 'Mark' : 'Marks'}]</div>
          <div className={styles.badgeContainer}>
            <DifficultyBadge difficulty={question.difficulty} />
          </div>
        </div>
      </div>
    </div>
  );
}

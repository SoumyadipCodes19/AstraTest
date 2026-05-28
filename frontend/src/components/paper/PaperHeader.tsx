import React from 'react';
import styles from './PaperHeader.module.css';

interface PaperHeaderProps {
  title: string;
  subject: string;
  duration: string;
  totalMarks: number;
}

export function PaperHeader({ title, subject, duration, totalMarks }: PaperHeaderProps) {
  return (
    <div className={styles.header}>
      <div className={styles.schoolInfo}>
        <h1 className={styles.schoolName}>VEDA AI ACADEMY</h1>
        <p className={styles.term}>Terminal Examination 2024-25</p>
      </div>
      
      <div className={styles.examDetails}>
        <h2 className={styles.title}>{title}</h2>
        <h3 className={styles.subject}>Subject: {subject}</h3>
      </div>
      
      <div className={styles.metaData}>
        <div className={styles.metaItem}>
          <span className={styles.label}>Time:</span>
          <span className={styles.value}>{duration}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.label}>Max. Marks:</span>
          <span className={styles.value}>{totalMarks}</span>
        </div>
      </div>
      <div className={styles.divider} />
    </div>
  );
}

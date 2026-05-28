import React from 'react';
import styles from './StudentInfoSection.module.css';

export function StudentInfoSection() {
  return (
    <div className={styles.container}>
      <div className={styles.row}>
        <div className={styles.field}>
          <span className={styles.label}>Name:</span>
          <div className={styles.line}></div>
        </div>
        <div className={styles.field}>
          <span className={styles.label}>Roll No:</span>
          <div className={styles.line}></div>
        </div>
      </div>
      <div className={styles.row}>
        <div className={styles.field}>
          <span className={styles.label}>Class/Section:</span>
          <div className={styles.line}></div>
        </div>
        <div className={styles.field}>
          <span className={styles.label}>Date:</span>
          <div className={styles.line}></div>
        </div>
      </div>
    </div>
  );
}

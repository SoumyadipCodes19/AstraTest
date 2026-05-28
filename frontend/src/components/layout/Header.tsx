import React from 'react';
import styles from './Header.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <div className={styles.search}>
          <input 
            type="text" 
            placeholder="Search assignments..." 
            className={styles.searchInput}
          />
        </div>
        <div className={styles.profile}>
          <div className={styles.avatar}>T</div>
          <span className={styles.name}>Teacher</span>
        </div>
      </div>
    </header>
  );
}

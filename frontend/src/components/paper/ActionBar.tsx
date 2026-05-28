import React from 'react';
import { Download, RefreshCw, Printer } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import styles from './ActionBar.module.css';

interface ActionBarProps {
  onDownload: () => void;
  onRegenerate: () => void;
  onPrint: () => void;
  isRegenerating?: boolean;
}

export function ActionBar({ onDownload, onRegenerate, onPrint, isRegenerating }: ActionBarProps) {
  return (
    <div className={styles.actionBar}>
      <div className={styles.left}>
        <Button variant="outline" onClick={onRegenerate} disabled={isRegenerating}>
          <RefreshCw size={16} className={`${styles.icon} ${isRegenerating ? styles.spin : ''}`} />
          Regenerate
        </Button>
      </div>
      <div className={styles.right}>
        <Button variant="secondary" onClick={onPrint}>
          <Printer size={16} className={styles.icon} />
          Print
        </Button>
        <Button variant="primary" onClick={onDownload}>
          <Download size={16} className={styles.icon} />
          Download PDF
        </Button>
      </div>
    </div>
  );
}

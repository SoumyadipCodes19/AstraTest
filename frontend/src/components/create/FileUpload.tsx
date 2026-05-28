import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import styles from './FileUpload.module.css';

interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  error?: string;
  selectedFile?: File | null;
}

export function FileUpload({ onFileSelect, error, selectedFile }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleRemove = () => {
    onFileSelect(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className={styles.container}>
      <label className={styles.label}>Upload Syllabus/Content (Optional)</label>
      <div 
        className={`${styles.dropzone} ${isDragging ? styles.dragging : ''} ${error ? styles.errorBorder : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={inputRef} 
          className={styles.hiddenInput} 
          onChange={handleFileChange}
          accept=".pdf,.doc,.docx,.txt"
        />
        
        {selectedFile ? (
          <div className={styles.selectedFile}>
            <div className={styles.fileInfo}>
              <Upload size={24} className={styles.fileIcon} />
              <span className={styles.fileName}>{selectedFile.name}</span>
            </div>
            <button 
              type="button"
              className={styles.removeBtn} 
              onClick={(e) => {
                e.stopPropagation();
                handleRemove();
              }}
            >
              Remove
            </button>
          </div>
        ) : (
          <div className={styles.uploadPrompt}>
            <Upload size={32} className={styles.icon} />
            <p className={styles.text}>Drag & drop a file here, or click to select</p>
            <p className={styles.subtext}>Supports PDF, DOCX, TXT</p>
          </div>
        )}
      </div>
      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  );
}

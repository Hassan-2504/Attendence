import React from "react";
import styles from "./Loader.module.css";

interface LoaderProps {
  size?: "sm" | "md" | "lg";
  text?: string;
}

export const Loader: React.FC<LoaderProps> = ({ size = "md", text }) => {
  return (
    <div className={styles.container}>
      <div className={`${styles.spinner} ${styles[size]}`}>
        <div className={styles.ring}></div>
        <div className={styles.ring}></div>
        <div className={styles.ring}></div>
      </div>
      {text && <p className={styles.text}>{text}</p>}
    </div>
  );
};

export const PageLoader: React.FC = () => {
  return (
    <div className={styles.pageLoader}>
      <div className={styles.logo}>
        <span className={styles.logoIcon}>📚</span>
        <span className={styles.logoText}>AttendEase</span>
      </div>
      <Loader size="lg" text="Loading..." />
    </div>
  );
};

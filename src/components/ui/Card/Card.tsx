import React from "react";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import styles from "./Card.module.css";

interface CardProps {
  children: ReactNode;
  className?: string;
  variant?: "default" | "elevated" | "outlined" | "gradient";
  padding?: "none" | "sm" | "md" | "lg";
  hoverable?: boolean;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = "",
  variant = "default",
  padding = "md",
  hoverable = false,
  onClick,
}) => {
  return (
    <motion.div
      whileHover={
        hoverable
          ? { y: -4, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" }
          : undefined
      }
      className={`${styles.card} ${styles[variant]} ${
        styles[`padding-${padding}`]
      } ${hoverable ? styles.hoverable : ""} ${className}`}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
};

interface CardHeaderProps {
  children: ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  children,
  className = "",
}) => {
  return <div className={`${styles.header} ${className}`}>{children}</div>;
};

interface CardContentProps {
  children: ReactNode;
  className?: string;
}

export const CardContent: React.FC<CardContentProps> = ({
  children,
  className = "",
}) => {
  return <div className={`${styles.content} ${className}`}>{children}</div>;
};

interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

export const CardFooter: React.FC<CardFooterProps> = ({
  children,
  className = "",
}) => {
  return <div className={`${styles.footer} ${className}`}>{children}</div>;
};

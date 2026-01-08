import React from "react";
import { Bell, Search } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { UserRole } from "../../types";
import { Badge } from "../ui";
import styles from "./Header.module.css";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const { user } = useAuth();

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case UserRole.Admin:
        return <Badge variant="primary">Admin</Badge>;
      case UserRole.Teacher:
        return <Badge variant="secondary">Teacher</Badge>;
      case UserRole.Student:
        return <Badge variant="info">Student</Badge>;
      default:
        return null;
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.titleSection}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      <div className={styles.actions}>
        <div className={styles.searchBox}>
          <Search size={18} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search..."
            className={styles.searchInput}
          />
        </div>
        <button className={styles.notificationBtn}>
          <Bell size={20} />
          <span className={styles.notificationDot}></span>
        </button>
        <div className={styles.userSection}>
          <div className={styles.userAvatar}>
            {user?.name.charAt(0).toUpperCase()}
          </div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{user?.name}</span>
            {user && getRoleBadge(user.role)}
          </div>
        </div>
      </div>
    </header>
  );
};

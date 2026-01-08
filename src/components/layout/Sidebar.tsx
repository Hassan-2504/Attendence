import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  BarChart3,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { UserRole } from "../../types";
import styles from "./Sidebar.module.css";

interface NavItem {
  icon: React.ReactNode;
  label: string;
  path: string;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  {
    icon: <LayoutDashboard size={20} />,
    label: "Dashboard",
    path: "/dashboard",
    roles: [UserRole.Admin, UserRole.Teacher, UserRole.Student],
  },
  {
    icon: <ClipboardList size={20} />,
    label: "Mark Attendance",
    path: "/attendance/mark",
    roles: [UserRole.Teacher],
  },
  {
    icon: <BarChart3 size={20} />,
    label: "Attendance Report",
    path: "/attendance/report",
    roles: [UserRole.Teacher, UserRole.Admin],
  },
  {
    icon: <BookOpen size={20} />,
    label: "My Attendance",
    path: "/attendance/my",
    roles: [UserRole.Student],
  },
  {
    icon: <Users size={20} />,
    label: "Manage Users",
    path: "/admin/users",
    roles: [UserRole.Admin],
  },
  {
    icon: <GraduationCap size={20} />,
    label: "Manage Classes",
    path: "/admin/classes",
    roles: [UserRole.Admin],
  },
  {
    icon: <BookOpen size={20} />,
    label: "Enrollments",
    path: "/admin/enrollments",
    roles: [UserRole.Admin],
  },
];

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const filteredNavItems = navItems.filter(
    (item) => user && item.roles.includes(user.role)
  );

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getRoleName = (role: UserRole) => {
    switch (role) {
      case UserRole.Admin:
        return "Administrator";
      case UserRole.Teacher:
        return "Teacher";
      case UserRole.Student:
        return "Student";
      default:
        return "User";
    }
  };

  const sidebarContent = (
    <>
      <div className={styles.header}>
        <motion.div
          className={styles.logo}
          animate={{ opacity: isOpen ? 1 : 0 }}
        >
          <span className={styles.logoIcon}>📚</span>
          {isOpen && <span className={styles.logoText}>AttendEase</span>}
        </motion.div>
        <button className={styles.toggleBtn} onClick={onToggle}>
          {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>

      <nav className={styles.nav}>
        {filteredNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ""}`
            }
            onClick={() => setIsMobileOpen(false)}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            {isOpen && <span className={styles.navLabel}>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        {isOpen && user && (
          <div className={styles.userInfo}>
            <div className={styles.avatar}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className={styles.userDetails}>
              <p className={styles.userName}>{user.name}</p>
              <p className={styles.userRole}>{getRoleName(user.role)}</p>
            </div>
          </div>
        )}
        <button className={styles.logoutBtn} onClick={handleLogout}>
          <LogOut size={20} />
          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        className={styles.mobileMenuBtn}
        onClick={() => setIsMobileOpen(!isMobileOpen)}
      >
        {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Desktop Sidebar */}
      <motion.aside
        className={`${styles.sidebar} ${
          isOpen ? styles.expanded : styles.collapsed
        }`}
        animate={{ width: isOpen ? 280 : 80 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              className={styles.overlay}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
            />
            <motion.aside
              className={`${styles.sidebar} ${styles.mobile}`}
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

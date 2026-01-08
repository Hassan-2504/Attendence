import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
} from "lucide-react";
import { format } from "date-fns";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Header } from "../../components/layout/Header";
import {
  Card,
  CardHeader,
  CardContent,
  Table,
  Badge,
  Loader,
} from "../../components/ui";
import { attendanceService } from "../../services/attendanceService";
import type { AttendanceRecord } from "../../types";
import { AttendanceStatus } from "../../types";
import { useAuth } from "../../context/AuthContext";
import styles from "./MyAttendance.module.css";

export const MyAttendancePage: React.FC = () => {
  const { user } = useAuth();
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMyAttendance = async () => {
      if (!user) return;

      try {
        const data = await attendanceService.getStudentAttendance(user.id);
        setAttendanceData(data);
      } catch (error) {
        console.error("Failed to load attendance");
      } finally {
        setIsLoading(false);
      }
    };

    fetchMyAttendance();
  }, [user]);

  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.Present:
        return (
          <Badge variant="success">
            <CheckCircle size={12} /> Present
          </Badge>
        );
      case AttendanceStatus.Absent:
        return (
          <Badge variant="error">
            <XCircle size={12} /> Absent
          </Badge>
        );
      case AttendanceStatus.Late:
        return (
          <Badge variant="warning">
            <Clock size={12} /> Late
          </Badge>
        );
      default:
        return null;
    }
  };

  const getStats = () => {
    const total = attendanceData.length;
    const present = attendanceData.filter(
      (a) => a.status === AttendanceStatus.Present
    ).length;
    const absent = attendanceData.filter(
      (a) => a.status === AttendanceStatus.Absent
    ).length;
    const late = attendanceData.filter(
      (a) => a.status === AttendanceStatus.Late
    ).length;
    const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 0;

    return { total, present, absent, late, attendanceRate };
  };

  const stats = getStats();

  // Generate chart data from attendance records
  const chartData = attendanceData
    .slice(0, 10)
    .reverse()
    .map((record) => ({
      date: format(new Date(record.date), "MMM dd"),
      value:
        record.status === AttendanceStatus.Present
          ? 100
          : record.status === AttendanceStatus.Late
          ? 50
          : 0,
    }));

  const columns = [
    {
      key: "className",
      header: "Class",
      render: (item: AttendanceRecord) => (
        <div className={styles.classCell}>
          <BookOpen size={18} />
          <span>{item.className}</span>
        </div>
      ),
    },
    {
      key: "date",
      header: "Date",
      render: (item: AttendanceRecord) => (
        <div className={styles.dateCell}>
          <Calendar size={16} />
          {format(new Date(item.date), "MMMM dd, yyyy")}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (item: AttendanceRecord) => getStatusBadge(item.status),
    },
  ];

  if (isLoading) {
    return (
      <div className={styles.page}>
        <Header title="My Attendance" subtitle="View your attendance history" />
        <div className={styles.loadingState}>
          <Loader size="lg" text="Loading your attendance..." />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <Header
        title="My Attendance"
        subtitle="View your attendance history and statistics"
      />

      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Stats Cards */}
        <div className={styles.statsGrid}>
          <motion.div
            className={`${styles.statCard} ${styles.highlight}`}
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
          >
            <div className={styles.statCircle}>
              <svg viewBox="0 0 36 36" className={styles.circularChart}>
                <path
                  className={styles.circleBg}
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={styles.circle}
                  strokeDasharray={`${stats.attendanceRate}, 100`}
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className={styles.percentage}>{stats.attendanceRate}%</span>
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statLabel}>Overall Attendance</span>
              <span className={styles.statDescription}>
                Based on {stats.total} records
              </span>
            </div>
          </motion.div>

          <div className={styles.statCard}>
            <div
              className={styles.statIcon}
              style={{
                background: "var(--success-50)",
                color: "var(--success-600)",
              }}
            >
              <CheckCircle size={24} />
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{stats.present}</span>
              <span className={styles.statLabel}>Present</span>
            </div>
          </div>

          <div className={styles.statCard}>
            <div
              className={styles.statIcon}
              style={{
                background: "var(--error-50)",
                color: "var(--error-600)",
              }}
            >
              <XCircle size={24} />
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{stats.absent}</span>
              <span className={styles.statLabel}>Absent</span>
            </div>
          </div>

          <div className={styles.statCard}>
            <div
              className={styles.statIcon}
              style={{
                background: "var(--warning-50)",
                color: "var(--warning-600)",
              }}
            >
              <Clock size={24} />
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{stats.late}</span>
              <span className={styles.statLabel}>Late</span>
            </div>
          </div>
        </div>

        {/* Chart Section */}
        {chartData.length > 0 && (
          <Card>
            <CardHeader>
              <div className={styles.chartHeader}>
                <div>
                  <h3>Attendance Trend</h3>
                  <p>Last 10 attendance records</p>
                </div>
                <TrendingUp size={24} className={styles.chartIcon} />
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient
                      id="attendanceGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} domain={[0, 100]} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    fill="url(#attendanceGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Attendance History */}
        <Card>
          <CardHeader>
            <h3>Attendance History</h3>
          </CardHeader>
          <CardContent>
            <Table
              columns={columns}
              data={attendanceData}
              keyExtractor={(item) => item.id}
              emptyMessage="No attendance records found"
            />
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

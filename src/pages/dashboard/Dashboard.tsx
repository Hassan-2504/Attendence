import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  GraduationCap,
  BookOpen,
  UserCheck,
  TrendingUp,
  Calendar,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Header } from "../../components/layout/Header";
import { StatCard, Card, CardHeader, CardContent } from "../../components/ui";
import { adminService } from "../../services/adminService";
import type { AdminStats } from "../../types";
import { UserRole } from "../../types";
import { useAuth } from "../../context/AuthContext";
import styles from "./Dashboard.module.css";

const attendanceData = [
  { name: "Mon", present: 85, absent: 15 },
  { name: "Tue", present: 88, absent: 12 },
  { name: "Wed", present: 92, absent: 8 },
  { name: "Thu", present: 78, absent: 22 },
  { name: "Fri", present: 95, absent: 5 },
];

const pieData = [
  { name: "Present", value: 85, color: "#10b981" },
  { name: "Absent", value: 10, color: "#ef4444" },
  { name: "Late", value: 5, color: "#f59e0b" },
];

const recentActivities = [
  {
    id: 1,
    type: "attendance",
    message: "Attendance marked for CS-101",
    time: "5 min ago",
    icon: CheckCircle2,
  },
  {
    id: 2,
    type: "enrollment",
    message: "New student enrolled in Math-201",
    time: "1 hour ago",
    icon: UserCheck,
  },
  {
    id: 3,
    type: "alert",
    message: "Low attendance alert for Physics-301",
    time: "2 hours ago",
    icon: AlertCircle,
  },
  {
    id: 4,
    type: "class",
    message: "New class created: Chemistry-101",
    time: "3 hours ago",
    icon: BookOpen,
  },
];

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (user?.role === UserRole.Admin) {
        try {
          const data = await adminService.getStats();
          setStats(data);
        } catch (error) {
          console.error("Failed to fetch stats:", error);
        }
      }
      setIsLoading(false);
    };

    fetchStats();
  }, [user]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <div className={styles.dashboard}>
      <Header
        title={`${getGreeting()}, ${user?.name?.split(" ")[0]}!`}
        subtitle="Here's what's happening with your attendance system"
      />

      <motion.div
        className={styles.content}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Stats Grid */}
        {(user?.role === UserRole.Admin || user?.role === UserRole.Teacher) && (
          <motion.div className={styles.statsGrid} variants={itemVariants}>
            <StatCard
              title="Total Students"
              value={isLoading ? "-" : stats?.totalStudents || 0}
              icon={Users}
              color="primary"
              trend={{ value: 12, isPositive: true }}
            />
            <StatCard
              title="Total Teachers"
              value={isLoading ? "-" : stats?.totalTeachers || 0}
              icon={GraduationCap}
              color="secondary"
            />
            <StatCard
              title="Active Classes"
              value={isLoading ? "-" : stats?.totalClasses || 0}
              icon={BookOpen}
              color="success"
            />
            <StatCard
              title="Enrollments"
              value={isLoading ? "-" : stats?.totalEnrollments || 0}
              icon={UserCheck}
              color="warning"
            />
          </motion.div>
        )}

        {/* Charts Section */}
        <div className={styles.chartsGrid}>
          {/* Attendance Trend Chart */}
          <motion.div variants={itemVariants}>
            <Card className={styles.chartCard}>
              <CardHeader>
                <div className={styles.chartHeader}>
                  <div>
                    <h3>Attendance Trend</h3>
                    <p>Weekly attendance overview</p>
                  </div>
                  <TrendingUp size={24} className={styles.chartIcon} />
                </div>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={attendanceData}>
                    <defs>
                      <linearGradient
                        id="presentGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#8b5cf6"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#8b5cf6"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "white",
                        border: "none",
                        borderRadius: "12px",
                        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="present"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      fill="url(#presentGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Attendance Distribution */}
          <motion.div variants={itemVariants}>
            <Card className={styles.chartCard}>
              <CardHeader>
                <div className={styles.chartHeader}>
                  <div>
                    <h3>Attendance Distribution</h3>
                    <p>Today's attendance breakdown</p>
                  </div>
                  <Calendar size={24} className={styles.chartIcon} />
                </div>
              </CardHeader>
              <CardContent>
                <div className={styles.pieChartWrapper}>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className={styles.pieLegend}>
                    {pieData.map((item) => (
                      <div key={item.name} className={styles.legendItem}>
                        <span
                          className={styles.legendDot}
                          style={{ backgroundColor: item.color }}
                        ></span>
                        <span className={styles.legendLabel}>{item.name}</span>
                        <span className={styles.legendValue}>
                          {item.value}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <h3>Recent Activity</h3>
            </CardHeader>
            <CardContent>
              <div className={styles.activityList}>
                {recentActivities.map((activity, index) => (
                  <motion.div
                    key={activity.id}
                    className={styles.activityItem}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div
                      className={`${styles.activityIcon} ${
                        styles[activity.type]
                      }`}
                    >
                      {(() => {
                        const Icon = activity.icon as any;
                        return <Icon size={18} />;
                      })()}
                    </div>
                    <div className={styles.activityContent}>
                      <p className={styles.activityMessage}>
                        {activity.message}
                      </p>
                      <span className={styles.activityTime}>
                        {activity.time}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
};

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  Calendar,
  Download,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import { format } from "date-fns";
import { Header } from "../../components/layout/Header";
import {
  Button,
  Card,
  CardContent,
  Select,
  Table,
  Badge,
  Loader,
} from "../../components/ui";
import { attendanceService } from "../../services/attendanceService";
import { adminService } from "../../services/adminService";
import { AttendanceStatus } from "../../types";
import type { AttendanceRecord, ClassDto } from "../../types";
import styles from "./AttendanceReport.module.css";

export const AttendanceReportPage: React.FC = () => {
  const [classes, setClasses] = useState<ClassDto[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [startDate, setStartDate] = useState<string>(
    format(
      new Date(new Date().setDate(new Date().getDate() - 30)),
      "yyyy-MM-dd"
    )
  );
  const [endDate, setEndDate] = useState<string>(
    format(new Date(), "yyyy-MM-dd")
  );
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const data = await adminService.getClasses();
        setClasses(data);
      } catch (error) {
        console.error("Failed to load classes");
      }
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      fetchReport();
    }
  }, [selectedClass, startDate, endDate]);

  const fetchReport = async () => {
    if (!selectedClass) return;

    setIsLoading(true);
    try {
      const data = await attendanceService.getClassAttendanceReport(
        parseInt(selectedClass),
        undefined,
        startDate,
        endDate
      );
      setAttendanceData(data);
    } catch (error) {
      console.error("Failed to load report");
    } finally {
      setIsLoading(false);
    }
  };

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

  const exportToCSV = () => {
    if (attendanceData.length === 0) {
      alert("No data to export");
      return;
    }

    const selectedClassName =
      classes.find((c) => c.id.toString() === selectedClass)?.name || "Report";

    // Prepare CSV headers
    const headers = ["Student Name", "Date", "Class", "Status"];

    // Prepare CSV rows
    const rows = attendanceData.map((record) => [
      record.studentName,
      format(new Date(record.date), "MMM dd, yyyy"),
      record.className,
      ["Present", "Absent", "Late"][record.status] || "Unknown",
    ]);

    // Combine headers and rows
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    // Create blob and download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `${selectedClassName}-report-${format(new Date(), "yyyy-MM-dd")}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = [
    {
      key: "studentName",
      header: "Student",
      render: (item: AttendanceRecord) => (
        <div className={styles.studentCell}>
          <div className={styles.avatar}>{item.studentName.charAt(0)}</div>
          <span>{item.studentName}</span>
        </div>
      ),
    },
    {
      key: "date",
      header: "Date",
      render: (item: AttendanceRecord) =>
        format(new Date(item.date), "MMM dd, yyyy"),
    },
    {
      key: "className",
      header: "Class",
    },
    {
      key: "status",
      header: "Status",
      render: (item: AttendanceRecord) => getStatusBadge(item.status),
    },
  ];

  return (
    <div className={styles.page}>
      <Header
        title="Attendance Report"
        subtitle="View and analyze attendance records"
      />

      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Filters */}
        <Card>
          <CardContent>
            <div className={styles.filtersGrid}>
              <Select
                label="Select Class"
                options={classes.map((c) => ({
                  value: c.id.toString(),
                  label: `${c.name} (${c.subjectCode})`,
                }))}
                value={selectedClass}
                onChange={setSelectedClass}
                placeholder="Choose a class..."
              />
              <div className={styles.dateField}>
                <label>Start Date</label>
                <div className={styles.dateWrapper}>
                  <Calendar size={18} />
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
              </div>
              <div className={styles.dateField}>
                <label>End Date</label>
                <div className={styles.dateWrapper}>
                  <Calendar size={18} />
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
              <Button
                variant="outline"
                leftIcon={<Download size={18} />}
                onClick={exportToCSV}
                disabled={attendanceData.length === 0}
              >
                Export CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        {selectedClass && attendanceData.length > 0 && (
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div
                className={styles.statIcon}
                style={{
                  background: "var(--primary-100)",
                  color: "var(--primary-600)",
                }}
              >
                <BarChart3 size={24} />
              </div>
              <div className={styles.statInfo}>
                <span className={styles.statValue}>
                  {stats.attendanceRate}%
                </span>
                <span className={styles.statLabel}>Attendance Rate</span>
              </div>
            </div>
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
        )}

        {/* Data Table */}
        {isLoading ? (
          <Card padding="lg">
            <div className={styles.loadingState}>
              <Loader size="lg" text="Loading report..." />
            </div>
          </Card>
        ) : !selectedClass ? (
          <Card padding="lg">
            <div className={styles.emptyState}>
              <Filter size={48} className={styles.emptyIcon} />
              <h3>Select a Class</h3>
              <p>Choose a class to view the attendance report</p>
            </div>
          </Card>
        ) : (
          <Table
            columns={columns}
            data={attendanceData}
            keyExtractor={(item) => item.id}
            emptyMessage="No attendance records found for the selected criteria"
          />
        )}
      </motion.div>
    </div>
  );
};

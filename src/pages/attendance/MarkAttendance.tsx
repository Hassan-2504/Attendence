import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Check,
  X,
  Clock,
  Users,
  Save,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { Header } from "../../components/layout/Header";
import {
  Button,
  Card,
  CardHeader,
  CardContent,
  Select,
  Badge,
  Loader,
} from "../../components/ui";
import { attendanceService } from "../../services/attendanceService";
import { adminService } from "../../services/adminService";
import { getErrorMessage } from "../../services/api";
import { AttendanceStatus } from "../../types";
import type {
  ClassDto,
  StudentWithAttendance,
  AttendanceInputDto,
} from "../../types";
import styles from "./MarkAttendance.module.css";

export const MarkAttendancePage: React.FC = () => {
  const [classes, setClasses] = useState<ClassDto[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>(
    format(new Date(), "yyyy-MM-dd")
  );
  const [students, setStudents] = useState<StudentWithAttendance[]>([]);
  const [attendanceData, setAttendanceData] = useState<
    Record<number, AttendanceStatus>
  >({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingClasses, setIsLoadingClasses] = useState(true);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const data = await adminService.getClasses();
        setClasses(data);
        if (data.length === 0) {
          toast.error("No classes found. You may not have any classes assigned.");
        }
      } catch (error) {
        console.error("Failed to load classes:", error);
        toast.error(getErrorMessage(error));
      } finally {
        setIsLoadingClasses(false);
      }
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass && selectedDate) {
      fetchStudents();
    }
  }, [selectedClass, selectedDate]);

  const fetchStudents = async () => {
    if (!selectedClass) return;

    setIsLoading(true);
    try {
      const data = await attendanceService.getClassStudentsWithAttendance(
        parseInt(selectedClass),
        selectedDate
      );
      setStudents(data);

      // Initialize attendance data from existing records
      const initialData: Record<number, AttendanceStatus> = {};
      data.forEach((student) => {
        if (student.isMarked && student.status !== null) {
          initialData[student.studentId] = student.status;
        }
      });
      setAttendanceData(initialData);
    } catch (error) {
      console.error("Failed to load students:", error);
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const setStudentAttendance = (
    studentId: number,
    status: AttendanceStatus
  ) => {
    setAttendanceData((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleSaveAttendance = async () => {
    if (!selectedClass || Object.keys(attendanceData).length === 0) {
      toast.error("Please mark attendance for at least one student");
      return;
    }

    setIsSaving(true);
    try {
      const attendanceRecords: AttendanceInputDto[] = Object.entries(
        attendanceData
      ).map(([studentId, status]) => ({
        studentId: parseInt(studentId),
        classId: parseInt(selectedClass),
        date: selectedDate,
        status,
      }));

      await attendanceService.markBulkAttendance(attendanceRecords);
      toast.success("Attendance saved successfully!");
      fetchStudents();
    } catch (error) {
      toast.error("Failed to save attendance");
    } finally {
      setIsSaving(false);
    }
  };

  const getAttendanceStats = () => {
    const total = students.length;
    const marked = Object.keys(attendanceData).length;
    const present = Object.values(attendanceData).filter(
      (s) => s === AttendanceStatus.Present
    ).length;
    const absent = Object.values(attendanceData).filter(
      (s) => s === AttendanceStatus.Absent
    ).length;
    const late = Object.values(attendanceData).filter(
      (s) => s === AttendanceStatus.Late
    ).length;

    return { total, marked, present, absent, late };
  };

  const stats = getAttendanceStats();

  return (
    <div className={styles.page}>
      <Header
        title="Mark Attendance"
        subtitle="Record student attendance for your classes"
      />

      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Selection Panel */}
        <Card className={styles.selectionCard}>
          <CardContent>
            <div className={styles.selectionGrid}>
              <div className={styles.selectWrapper}>
                <Select
                  label="Select Class"
                  options={classes.map((c) => ({
                    value: c.id.toString(),
                    label: `${c.name} (${c.subjectCode})`,
                  }))}
                  value={selectedClass}
                  onChange={setSelectedClass}
                  placeholder={isLoadingClasses ? "Loading classes..." : "Choose a class..."}
                  disabled={isLoadingClasses}
                />
              </div>
              <div className={styles.dateWrapper}>
                <label className={styles.dateLabel}>Date</label>
                <div className={styles.dateInputWrapper}>
                  <Calendar size={18} className={styles.dateIcon} />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className={styles.dateInput}
                  />
                </div>
              </div>
              <Button
                variant="outline"
                leftIcon={<RefreshCw size={18} />}
                onClick={fetchStudents}
                disabled={!selectedClass}
              >
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        {selectedClass && students.length > 0 && (
          <div className={styles.statsGrid}>
            <div className={`${styles.statCard} ${styles.total}`}>
              <Users size={24} />
              <div>
                <span className={styles.statValue}>{stats.total}</span>
                <span className={styles.statLabel}>Total Students</span>
              </div>
            </div>
            <div className={`${styles.statCard} ${styles.present}`}>
              <Check size={24} />
              <div>
                <span className={styles.statValue}>{stats.present}</span>
                <span className={styles.statLabel}>Present</span>
              </div>
            </div>
            <div className={`${styles.statCard} ${styles.absent}`}>
              <X size={24} />
              <div>
                <span className={styles.statValue}>{stats.absent}</span>
                <span className={styles.statLabel}>Absent</span>
              </div>
            </div>
            <div className={`${styles.statCard} ${styles.late}`}>
              <Clock size={24} />
              <div>
                <span className={styles.statValue}>{stats.late}</span>
                <span className={styles.statLabel}>Late</span>
              </div>
            </div>
          </div>
        )}

        {/* Students List */}
        {isLoading ? (
          <Card padding="lg">
            <div className={styles.loadingState}>
              <Loader size="lg" text="Loading students..." />
            </div>
          </Card>
        ) : !selectedClass ? (
          <Card padding="lg">
            <div className={styles.emptyState}>
              <Users size={48} className={styles.emptyIcon} />
              <h3>Select a Class</h3>
              <p>
                Choose a class from the dropdown to view and mark attendance
              </p>
            </div>
          </Card>
        ) : students.length === 0 ? (
          <Card padding="lg">
            <div className={styles.emptyState}>
              <Users size={48} className={styles.emptyIcon} />
              <h3>No Students Found</h3>
              <p>No students are enrolled in this class yet</p>
            </div>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader>
                <div className={styles.listHeader}>
                  <h3>Students ({students.length})</h3>
                  <div className={styles.quickActions}>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const newData: Record<number, AttendanceStatus> = {};
                        students.forEach(
                          (s) =>
                            (newData[s.studentId] = AttendanceStatus.Present)
                        );
                        setAttendanceData(newData);
                      }}
                    >
                      Mark All Present
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const newData: Record<number, AttendanceStatus> = {};
                        students.forEach(
                          (s) =>
                            (newData[s.studentId] = AttendanceStatus.Absent)
                        );
                        setAttendanceData(newData);
                      }}
                    >
                      Mark All Absent
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className={styles.studentsList}>
                {students.map((student, index) => (
                  <motion.div
                    key={student.studentId}
                    className={styles.studentCard}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div className={styles.studentInfo}>
                      <div className={styles.studentAvatar}>
                        {student.studentName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className={styles.studentName}>
                          {student.studentName}
                        </h4>
                        <span className={styles.studentId}>
                          ID: {student.studentId}
                        </span>
                      </div>
                      {student.isMarked && (
                        <Badge variant="info" size="sm">
                          Already Marked
                        </Badge>
                      )}
                    </div>
                    <div className={styles.attendanceButtons}>
                      <button
                        className={`${styles.attendanceBtn} ${
                          styles.presentBtn
                        } ${
                          attendanceData[student.studentId] ===
                          AttendanceStatus.Present
                            ? styles.active
                            : ""
                        }`}
                        onClick={() =>
                          setStudentAttendance(
                            student.studentId,
                            AttendanceStatus.Present
                          )
                        }
                      >
                        <Check size={18} />
                        Present
                      </button>
                      <button
                        className={`${styles.attendanceBtn} ${
                          styles.absentBtn
                        } ${
                          attendanceData[student.studentId] ===
                          AttendanceStatus.Absent
                            ? styles.active
                            : ""
                        }`}
                        onClick={() =>
                          setStudentAttendance(
                            student.studentId,
                            AttendanceStatus.Absent
                          )
                        }
                      >
                        <X size={18} />
                        Absent
                      </button>
                      <button
                        className={`${styles.attendanceBtn} ${styles.lateBtn} ${
                          attendanceData[student.studentId] ===
                          AttendanceStatus.Late
                            ? styles.active
                            : ""
                        }`}
                        onClick={() =>
                          setStudentAttendance(
                            student.studentId,
                            AttendanceStatus.Late
                          )
                        }
                      >
                        <Clock size={18} />
                        Late
                      </button>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>

            {/* Save Button */}
            <div className={styles.saveSection}>
              <Button
                variant="primary"
                size="lg"
                leftIcon={<Save size={20} />}
                onClick={handleSaveAttendance}
                isLoading={isSaving}
                disabled={Object.keys(attendanceData).length === 0}
              >
                Save Attendance ({stats.marked}/{stats.total} marked)
              </Button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

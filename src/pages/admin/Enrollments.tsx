import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  UserPlus,
  BookOpen,
  Users,
  CheckCircle,
  ArrowRight,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { Header } from "../../components/layout/Header";
import {
  Button,
  Card,
  CardHeader,
  CardContent,
  Select,
  Loader,
  Table,
  Badge,
} from "../../components/ui";
import { adminService } from "../../services/adminService";
import { getErrorMessage } from "../../services/api";
import type { ClassDto, User as UserType, EnrollmentDto, Enrollment } from "../../types";
import { UserRole } from "../../types";
import styles from "./Enrollments.module.css";

export const EnrollmentsPage: React.FC = () => {
  const [classes, setClasses] = useState<ClassDto[]>([]);
  const [students, setStudents] = useState<UserType[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [classesData, studentsData, enrollmentsData] = await Promise.all([
        adminService.getClasses(),
        adminService.getUsers(UserRole.Student),
        adminService.getEnrollments(),
      ]);
      setClasses(classesData);
      setStudents(studentsData);
      setEnrollments(enrollmentsData);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!selectedClass || !selectedStudent) {
      toast.error("Please select both a class and a student");
      return;
    }

    setIsSubmitting(true);
    try {
      const enrollment: EnrollmentDto = {
        studentId: parseInt(selectedStudent),
        classId: parseInt(selectedClass),
      };
      await adminService.enrollStudent(enrollment);
      toast.success("Student enrolled successfully!");
      setSelectedStudent("");
      fetchData();
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await adminService.deleteEnrollment(id);
      toast.success("Enrollment deleted successfully!");
      setDeleteConfirmId(null);
      fetchData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const columns = [
    {
      key: "studentName",
      header: "Student",
      render: (item: Enrollment) => (
        <div className={styles.studentCell}>
          <div className={styles.studentAvatar}>
            {item.studentName.charAt(0).toUpperCase()}
          </div>
          <span>{item.studentName}</span>
        </div>
      ),
    },
    {
      key: "className",
      header: "Class",
      render: (item: Enrollment) => (
        <Badge variant="primary">{item.className}</Badge>
      ),
    },
    {
      key: "id",
      header: "ID",
      render: (item: Enrollment) => (
        <span className={styles.enrollmentId}>#{item.id}</span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (item: Enrollment) => (
        <div className={styles.actions}>
          {deleteConfirmId === item.id ? (
            <div className={styles.deleteConfirm}>
              <button
                className={styles.confirmBtn}
                onClick={() => handleDelete(item.id)}
              >
                Confirm
              </button>
              <button
                className={styles.cancelBtn}
                onClick={() => setDeleteConfirmId(null)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              className={styles.deleteBtn}
              onClick={() => setDeleteConfirmId(item.id)}
              title="Delete enrollment"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className={styles.page}>
        <Header title="Enrollments" subtitle="Enroll students in classes" />
        <div className={styles.loadingState}>
          <Loader size="lg" text="Loading..." />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <Header
        title="Student Enrollments"
        subtitle="Enroll students in classes"
      />

      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Stats Row */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div
              className={styles.statIcon}
              style={{
                background: "var(--primary-100)",
                color: "var(--primary-600)",
              }}
            >
              <Users size={24} />
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{students.length}</span>
              <span className={styles.statLabel}>Total Students</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <div
              className={styles.statIcon}
              style={{
                background: "var(--accent-100)",
                color: "var(--accent-600)",
              }}
            >
              <BookOpen size={24} />
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{classes.length}</span>
              <span className={styles.statLabel}>Available Classes</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <div
              className={styles.statIcon}
              style={{
                background: "var(--success-100)",
                color: "var(--success-600)",
              }}
            >
              <CheckCircle size={24} />
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{enrollments.length}</span>
              <span className={styles.statLabel}>Total Enrollments</span>
            </div>
          </div>
        </div>

        {/* Enrollment Form */}
        <Card className={styles.enrollmentCard}>
          <CardHeader>
            <div className={styles.cardHeader}>
              <UserPlus size={24} className={styles.headerIcon} />
              <div>
                <h3>Enroll Student</h3>
                <p>Select a class and student to create an enrollment</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className={styles.enrollmentForm}>
              <div className={styles.formGrid}>
                <div className={styles.formStep}>
                  <div className={styles.stepNumber}>1</div>
                  <div className={styles.stepContent}>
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
                  </div>
                </div>

                <div className={styles.arrow}>
                  <ArrowRight size={24} />
                </div>

                <div className={styles.formStep}>
                  <div className={styles.stepNumber}>2</div>
                  <div className={styles.stepContent}>
                    <Select
                      label="Select Student"
                      options={students.map((s) => ({
                        value: s.id.toString(),
                        label: s.name,
                      }))}
                      value={selectedStudent}
                      onChange={setSelectedStudent}
                      placeholder="Choose a student..."
                    />
                  </div>
                </div>
              </div>

              <div className={styles.submitSection}>
                <Button
                  variant="primary"
                  size="lg"
                  leftIcon={<UserPlus size={20} />}
                  onClick={handleEnroll}
                  isLoading={isSubmitting}
                  disabled={!selectedClass || !selectedStudent}
                >
                  Enroll Student
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Enrollments List */}
        <Card>
          <CardHeader>
            <h3>All Enrollments</h3>
          </CardHeader>
          <CardContent>
            <Table
              columns={columns}
              data={enrollments}
              keyExtractor={(item) => item.id}
              emptyMessage="No enrollments found"
            />
          </CardContent>
        </Card>

        {/* Quick Tips */}
        <Card className={styles.tipsCard}>
          <CardContent>
            <div className={styles.tips}>
              <h4>💡 Quick Tips</h4>
              <ul>
                <li>Students can only be enrolled in a class once</li>
                <li>Teachers can mark attendance for enrolled students only</li>
                <li>Students can view attendance for their enrolled classes</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

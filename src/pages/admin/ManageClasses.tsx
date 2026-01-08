import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Plus, Search, X, Code, User, Edit2, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { Header } from "../../components/layout/Header";
import {
  Button,
  Card,
  CardContent,
  Input,
  Select,
  Table,
  Badge,
} from "../../components/ui";
import { adminService } from "../../services/adminService";
import { getErrorMessage } from "../../services/api";
import type { ClassDto, ClassCreateDto, ClassUpdateDto, User as UserType } from "../../types";
import { UserRole } from "../../types";
import styles from "./ManageClasses.module.css";

export const ManageClassesPage: React.FC = () => {
  const [classes, setClasses] = useState<ClassDto[]>([]);
  const [teachers, setTeachers] = useState<UserType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassDto | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // Form state
  const [formData, setFormData] = useState<ClassCreateDto>({
    name: "",
    subjectCode: "",
    teacherId: 0,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [classesData, teachersData] = await Promise.all([
        adminService.getClasses(),
        adminService.getUsers(UserRole.Teacher),
      ]);
      setClasses(classesData);
      setTeachers(teachersData);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = "Class name is required";
    }

    if (!formData.subjectCode.trim()) {
      errors.subjectCode = "Subject code is required";
    }

    if (!formData.teacherId || formData.teacherId === 0) {
      errors.teacherId = "Please select a teacher";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      if (isEditMode && editingClass) {
        const updateData: ClassUpdateDto = {
          name: formData.name,
          subjectCode: formData.subjectCode,
          teacherId: formData.teacherId,
        };
        await adminService.updateClass(editingClass.id, updateData);
        toast.success("Class updated successfully!");
      } else {
        await adminService.createClass(formData);
        toast.success("Class created successfully!");
      }
      closeModal();
      fetchData();
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (cls: ClassDto) => {
    const teacher = teachers.find(t => t.name === cls.teacherName);
    setEditingClass(cls);
    setFormData({
      name: cls.name,
      subjectCode: cls.subjectCode,
      teacherId: teacher?.id || 0,
    });
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await adminService.deleteClass(id);
      toast.success("Class deleted successfully!");
      setDeleteConfirmId(null);
      fetchData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setEditingClass(null);
    setFormData({ name: "", subjectCode: "", teacherId: 0 });
    setFormErrors({});
  };

  const filteredClasses = classes.filter(
    (cls) =>
      cls.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cls.subjectCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cls.teacherName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      key: "name",
      header: "Class",
      render: (item: ClassDto) => (
        <div className={styles.classCell}>
          <div className={styles.classIcon}>
            <BookOpen size={20} />
          </div>
          <div className={styles.classInfo}>
            <span className={styles.className}>{item.name}</span>
            <span className={styles.subjectCode}>{item.subjectCode}</span>
          </div>
        </div>
      ),
    },
    {
      key: "subjectCode",
      header: "Subject Code",
      render: (item: ClassDto) => (
        <Badge variant="primary">{item.subjectCode}</Badge>
      ),
    },
    {
      key: "teacherName",
      header: "Teacher",
      render: (item: ClassDto) => (
        <div className={styles.teacherCell}>
          <div className={styles.teacherAvatar}>
            {item.teacherName.charAt(0).toUpperCase()}
          </div>
          <span>{item.teacherName}</span>
        </div>
      ),
    },
    {
      key: "id",
      header: "ID",
      render: (item: ClassDto) => (
        <span className={styles.classId}>#{item.id}</span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (item: ClassDto) => (
        <div className={styles.actions}>
          <button
            className={styles.editBtn}
            onClick={() => handleEdit(item)}
            title="Edit class"
          >
            <Edit2 size={16} />
          </button>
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
              title="Delete class"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <Header title="Manage Classes" subtitle="Create and manage classes" />

      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Toolbar */}
        <Card>
          <CardContent>
            <div className={styles.toolbar}>
              <div className={styles.searchWrapper}>
                <Search size={18} className={styles.searchIcon} />
                <input
                  type="text"
                  placeholder="Search classes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={styles.searchInput}
                />
              </div>
              <Button
                variant="primary"
                leftIcon={<Plus size={18} />}
                onClick={() => {
                  setIsEditMode(false);
                  setEditingClass(null);
                  setFormData({ name: "", subjectCode: "", teacherId: 0 });
                  setIsModalOpen(true);
                }}
              >
                Add Class
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className={styles.statsRow}>
          <div className={styles.stat}>
            <BookOpen size={20} />
            <span>{classes.length} Total Classes</span>
          </div>
          <div className={styles.stat}>
            <User size={20} />
            <span>{teachers.length} Teachers</span>
          </div>
        </div>

        {/* Table */}
        <Table
          columns={columns}
          data={filteredClasses}
          keyExtractor={(item) => item.id}
          isLoading={isLoading}
          emptyMessage="No classes found"
        />
      </motion.div>

      {/* Create Class Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              className={styles.overlay}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
            />
            <motion.div
              className={styles.modal}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
            >
              <div className={styles.modalHeader}>
                <div className={styles.modalIcon}>
                  {isEditMode ? <Edit2 size={24} /> : <BookOpen size={24} />}
                </div>
                <div>
                  <h2>{isEditMode ? "Edit Class" : "Create New Class"}</h2>
                  <p>{isEditMode ? "Update class information" : "Add a new class to the system"}</p>
                </div>
                <button
                  className={styles.closeBtn}
                  onClick={closeModal}
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className={styles.form}>
                <Input
                  label="Class Name"
                  placeholder="e.g., Introduction to Computer Science"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  error={formErrors.name}
                  leftIcon={<BookOpen size={18} />}
                />

                <Input
                  label="Subject Code"
                  placeholder="e.g., CS-101"
                  value={formData.subjectCode}
                  onChange={(e) =>
                    setFormData({ ...formData, subjectCode: e.target.value })
                  }
                  error={formErrors.subjectCode}
                  leftIcon={<Code size={18} />}
                />

                <Select
                  label="Assign Teacher"
                  options={teachers.map((t) => ({
                    value: t.id.toString(),
                    label: t.name,
                  }))}
                  value={formData.teacherId.toString()}
                  onChange={(value) =>
                    setFormData({ ...formData, teacherId: parseInt(value) })
                  }
                  placeholder="Select a teacher..."
                />
                {formErrors.teacherId && (
                  <span className={styles.error}>{formErrors.teacherId}</span>
                )}

                <div className={styles.modalActions}>
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={closeModal}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    type="submit"
                    isLoading={isSubmitting}
                  >
                    {isEditMode ? "Update Class" : "Create Class"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

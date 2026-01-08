import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Plus,
  Search,
  UserPlus,
  X,
  Mail,
  User,
  Lock,
  GraduationCap,
  Edit2,
  Trash2,
} from "lucide-react";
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
import type { User as UserType, UserCreateDto, UserUpdateDto } from "../../types";
import { UserRole } from "../../types";
import styles from "./ManageUsers.module.css";

export const ManageUsersPage: React.FC = () => {
  const [users, setUsers] = useState<UserType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // Form state
  const [formData, setFormData] = useState<UserCreateDto>({
    name: "",
    email: "",
    password: "",
    role: UserRole.Student,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const role =
        roleFilter !== "all" ? (parseInt(roleFilter) as UserRole) : undefined;
      const data = await adminService.getUsers(role);
      setUsers(data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Invalid email format";
    }

    // Password is only required for new users
    if (!isEditMode && !formData.password) {
      errors.password = "Password is required";
    } else if (formData.password && formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      if (isEditMode && editingUser) {
        const updateData: UserUpdateDto = {
          name: formData.name,
          email: formData.email,
        };
        if (formData.password) {
          updateData.password = formData.password;
        }
        await adminService.updateUser(editingUser.id, updateData);
        toast.success("User updated successfully!");
      } else {
        await adminService.createUser(formData);
        toast.success("User created successfully!");
      }
      closeModal();
      fetchUsers();
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (user: UserType) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
    });
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await adminService.deleteUser(id);
      toast.success("User deleted successfully!");
      setDeleteConfirmId(null);
      fetchUsers();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setEditingUser(null);
    setFormData({
      name: "",
      email: "",
      password: "",
      role: UserRole.Student,
    });
    setFormErrors({});
  };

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

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      key: "name",
      header: "User",
      render: (item: UserType) => (
        <div className={styles.userCell}>
          <div className={styles.avatar}>
            {item.name.charAt(0).toUpperCase()}
          </div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{item.name}</span>
            <span className={styles.userEmail}>{item.email}</span>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (item: UserType) => (
        <span className={styles.email}>{item.email}</span>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (item: UserType) => getRoleBadge(item.role),
    },
    {
      key: "id",
      header: "ID",
      render: (item: UserType) => (
        <span className={styles.userId}>#{item.id}</span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (item: UserType) => (
        item.role !== UserRole.Admin ? (
          <div className={styles.actions}>
            <button
              className={styles.editBtn}
              onClick={() => handleEdit(item)}
              title="Edit user"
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
                title="Delete user"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        ) : (
          <span className={styles.noActions}>-</span>
        )
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <Header
        title="Manage Users"
        subtitle="Create and manage teachers and students"
      />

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
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={styles.searchInput}
                />
              </div>
              <Select
                options={[
                  { value: "all", label: "All Roles" },
                  { value: UserRole.Teacher.toString(), label: "Teachers" },
                  { value: UserRole.Student.toString(), label: "Students" },
                ]}
                value={roleFilter}
                onChange={setRoleFilter}
              />
              <Button
                variant="primary"
                leftIcon={<Plus size={18} />}
                onClick={() => {
                  setIsEditMode(false);
                  setEditingUser(null);
                  setFormData({
                    name: "",
                    email: "",
                    password: "",
                    role: UserRole.Student,
                  });
                  setIsModalOpen(true);
                }}
              >
                Add User
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className={styles.statsRow}>
          <div className={styles.stat}>
            <Users size={20} />
            <span>{users.length} Total Users</span>
          </div>
          <div className={styles.stat}>
            <GraduationCap size={20} />
            <span>
              {users.filter((u) => u.role === UserRole.Teacher).length} Teachers
            </span>
          </div>
          <div className={styles.stat}>
            <User size={20} />
            <span>
              {users.filter((u) => u.role === UserRole.Student).length} Students
            </span>
          </div>
        </div>

        {/* Table */}
        <Table
          columns={columns}
          data={filteredUsers}
          keyExtractor={(item) => item.id}
          isLoading={isLoading}
          emptyMessage="No users found"
        />
      </motion.div>

      {/* Create User Modal */}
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
                  {isEditMode ? <Edit2 size={24} /> : <UserPlus size={24} />}
                </div>
                <div>
                  <h2>{isEditMode ? "Edit User" : "Create New User"}</h2>
                  <p>{isEditMode ? "Update user information" : "Add a new teacher or student"}</p>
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
                  label="Full Name"
                  placeholder="Enter full name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  error={formErrors.name}
                  leftIcon={<User size={18} />}
                />

                <Input
                  label="Email Address"
                  type="email"
                  placeholder="Enter email address"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  error={formErrors.email}
                  leftIcon={<Mail size={18} />}
                />

                <Input
                  label={isEditMode ? "New Password (leave blank to keep current)" : "Password"}
                  type="password"
                  placeholder={isEditMode ? "Enter new password (optional)" : "Enter password"}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  error={formErrors.password}
                  leftIcon={<Lock size={18} />}
                />

                {!isEditMode && (
                  <Select
                    label="Role"
                    options={[
                      { value: UserRole.Student.toString(), label: "Student" },
                      { value: UserRole.Teacher.toString(), label: "Teacher" },
                    ]}
                    value={formData.role.toString()}
                    onChange={(value) =>
                      setFormData({
                        ...formData,
                        role: parseInt(value) as UserRole,
                      })
                    }
                  />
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
                    {isEditMode ? "Update User" : "Create User"}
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

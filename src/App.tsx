import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { MainLayout } from "./components/layout/MainLayout";
import { LoginPage } from "./pages/auth/Login";
import { Dashboard } from "./pages/dashboard/Dashboard";
import { MarkAttendancePage } from "./pages/attendance/MarkAttendance";
import { AttendanceReportPage } from "./pages/attendance/AttendanceReport";
import { MyAttendancePage } from "./pages/attendance/MyAttendance";
import { ManageUsersPage } from "./pages/admin/ManageUsers";
import { ManageClassesPage } from "./pages/admin/ManageClasses";
import { EnrollmentsPage } from "./pages/admin/Enrollments";
import { UserRole } from "./types";
import "./styles/globals.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: unknown) {
    // eslint-disable-next-line no-console
    console.error('Unhandled error in React tree:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24 }}>
          <h1 style={{ color: '#ef4444' }}>Application Error</h1>
          <pre style={{ whiteSpace: 'pre-wrap', background: '#111827', color: '#fff', padding: 12, borderRadius: 8 }}>{String(this.state.error && this.state.error.stack)}</pre>
          <p>Reload the page or check the console for details.</p>
        </div>
      );
    }

    return this.props.children as React.ReactElement;
  }
}

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      {/* Error boundary to surface runtime errors */}
      <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />

              {/* Attendance Routes */}
              <Route
                path="attendance/mark"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.Teacher]}>
                    <MarkAttendancePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="attendance/report"
                element={
                  <ProtectedRoute
                    allowedRoles={[UserRole.Teacher, UserRole.Admin]}
                  >
                    <AttendanceReportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="attendance/my"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.Student]}>
                    <MyAttendancePage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="admin/users"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.Admin]}>
                    <ManageUsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/classes"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.Admin]}>
                    <ManageClassesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/enrollments"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.Admin]}>
                    <EnrollmentsPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>

        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "white",
              color: "#1f2937",
              borderRadius: "12px",
              boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
              padding: "16px",
              fontSize: "0.9375rem",
            },
            success: {
              iconTheme: {
                primary: "#10b981",
                secondary: "white",
              },
            },
            error: {
              iconTheme: {
                primary: "#ef4444",
                secondary: "white",
              },
            },
          }}
        />
      </AuthProvider>
      </ErrorBoundary>
    </QueryClientProvider>
  );
};

export default App;

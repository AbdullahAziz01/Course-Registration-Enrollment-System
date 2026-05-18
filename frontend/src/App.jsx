import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Home } from './pages/Home';
import { Courses } from './pages/Courses';
import { CourseDetail } from './pages/CourseDetail';
import { Portal } from './pages/Portal';
import { Instructors } from './pages/Instructors';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminAudit } from './pages/admin/AdminAudit';
import { AdminMetrics } from './pages/admin/AdminMetrics';
import { AdminIndexes } from './pages/admin/AdminIndexes';
import { AdminLab } from './pages/admin/AdminLab';
import { AdminBackup } from './pages/admin/AdminBackup';
import { AdminStudents } from './pages/admin/AdminStudents';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminReport } from './pages/admin/AdminReport';

function NotFound() {
  return (
    <div className="page">
      <h2>Page not found</h2>
      <p style={{ color: 'var(--muted)' }}>Check the URL or use the navigation bar.</p>
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user && !loading ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={user && !loading ? <Navigate to="/" replace /> : <Register />} />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Home />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/:id" element={<CourseDetail />} />
        <Route path="portal" element={<Portal />} />
        <Route path="instructors" element={<Instructors />} />
        <Route
          path="admin"
          element={
            <ProtectedRoute roles={['Admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/audit"
          element={
            <ProtectedRoute roles={['Admin']}>
              <AdminAudit />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/metrics"
          element={
            <ProtectedRoute roles={['Admin']}>
              <AdminMetrics />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/indexes"
          element={
            <ProtectedRoute roles={['Admin']}>
              <AdminIndexes />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/lab"
          element={
            <ProtectedRoute roles={['Admin']}>
              <AdminLab />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/backup"
          element={
            <ProtectedRoute roles={['Admin']}>
              <AdminBackup />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/students"
          element={
            <ProtectedRoute roles={['Admin']}>
              <AdminStudents />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/users"
          element={
            <ProtectedRoute roles={['Admin']}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/report"
          element={
            <ProtectedRoute roles={['Admin']}>
              <AdminReport />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

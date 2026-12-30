import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import NotificationPopup from './components/NotificationPopup';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import RoleLoginPage from './pages/RoleLoginPage';
import RoleRegisterPage from './pages/RoleRegisterPage';
import SeekerDashboard from './pages/SeekerDashboard';
import WorkerDashboard from './pages/WorkerDashboard';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Routes>
          <Route path="/" element={<LandingPage />} />

          {/* Separate Role Login Pages */}
          <Route path="/login/seeker" element={<RoleLoginPage role="seeker" />} />
          <Route path="/login/worker" element={<RoleLoginPage role="worker" />} />
          <Route path="/login/admin" element={<RoleLoginPage role="admin" />} />

          {/* Separate Seeker & Worker Registration (No public Admin registration) */}
          <Route path="/register/seeker" element={<RoleRegisterPage role="seeker" />} />
          <Route path="/register/worker" element={<RoleRegisterPage role="worker" />} />

          {/* Role-Locked Dashboards */}
          <Route
            path="/seeker"
            element={
              <ProtectedRoute allowedRole="seeker">
                <SeekerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/worker"
            element={
              <ProtectedRoute allowedRole="worker">
                <WorkerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <NotificationPopup />
    </div>
  );
}

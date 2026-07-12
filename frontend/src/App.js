import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

// Layout
import MainLayout from './components/layout/MainLayout';
import DashboardLayout from './components/layout/DashboardLayout';

// Auth Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';

// Patient Pages
import ClinicsPage from './pages/patient/ClinicsPage';
import ClinicDetailPage from './pages/patient/ClinicDetailPage';
import DoctorsPage from './pages/patient/DoctorsPage';
import DoctorDetailPage from './pages/patient/DoctorDetailPage';
import BookAppointmentPage from './pages/patient/BookAppointmentPage';
import PatientDashboard from './pages/patient/PatientDashboard';
import MyAppointmentsPage from './pages/patient/MyAppointmentsPage';
import PaymentPage from './pages/patient/PaymentPage';
import PaymentHistoryPage from './pages/patient/PaymentHistoryPage';
import EmergencyPage from './pages/patient/EmergencyPage';
import AIAssistantPage from './pages/patient/AIAssistantPage';
import ProfilePage from './pages/patient/ProfilePage';

// Doctor Pages
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorAppointmentsPage from './pages/doctor/DoctorAppointmentsPage';
import DoctorProfilePage from './pages/doctor/DoctorProfilePage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminClinicsPage from './pages/admin/AdminClinicsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminDoctorsPage from './pages/admin/AdminDoctorsPage';

// Clinic Manager Pages
import ClinicManagerDashboard from './pages/clinic/ClinicManagerDashboard';
import ClinicAppointmentsPage from './pages/clinic/ClinicAppointmentsPage';
import ClinicEmergencyPage from './pages/clinic/ClinicEmergencyPage';
import ClinicSettingsPage from './pages/clinic/ClinicSettingsPage';

// Protected Route Component
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const { user } = useAuth();
  if (user) {
    const dashboardMap = { admin: '/admin', doctor: '/doctor', clinic_manager: '/clinic-manager', patient: '/dashboard' };
    return <Navigate to={dashboardMap[user.role] || '/dashboard'} replace />;
  }
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/clinics" element={<ClinicsPage />} />
        <Route path="/clinics/:id" element={<ClinicDetailPage />} />
        <Route path="/doctors" element={<DoctorsPage />} />
        <Route path="/doctors/:id" element={<DoctorDetailPage />} />
        <Route path="/ai-assistant" element={<AIAssistantPage />} />
      </Route>

      {/* Auth routes */}
      <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
      <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
      <Route path="/verify-email/:token" element={<VerifyEmailPage />} />

      {/* Patient routes */}
      <Route element={<ProtectedRoute roles={['patient']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<PatientDashboard />} />
        <Route path="/my-appointments" element={<MyAppointmentsPage />} />
        <Route path="/book-appointment/:doctorId" element={<BookAppointmentPage />} />
        <Route path="/payment/:appointmentId" element={<PaymentPage />} />
        <Route path="/payment-history" element={<PaymentHistoryPage />} />
        <Route path="/emergency" element={<EmergencyPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      {/* Doctor routes */}
      <Route element={<ProtectedRoute roles={['doctor']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/doctor" element={<DoctorDashboard />} />
        <Route path="/doctor/appointments" element={<DoctorAppointmentsPage />} />
        <Route path="/doctor/profile" element={<DoctorProfilePage />} />
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/clinics" element={<AdminClinicsPage />} />
        <Route path="/admin/categories" element={<AdminCategoriesPage />} />
        <Route path="/admin/doctors" element={<AdminDoctorsPage />} />
      </Route>

      {/* Clinic Manager routes */}
      <Route element={<ProtectedRoute roles={['clinic_manager']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/clinic-manager" element={<ClinicManagerDashboard />} />
        <Route path="/clinic-manager/appointments" element={<ClinicAppointmentsPage />} />
        <Route path="/clinic-manager/emergency" element={<ClinicEmergencyPage />} />
        <Route path="/clinic-manager/settings" element={<ClinicSettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { background: '#fff', color: '#1e293b', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.15)', borderRadius: '12px', padding: '12px 16px' },
              success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
              error: { iconTheme: { primary: '#dc2626', secondary: '#fff' } },
            }}
          />
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;

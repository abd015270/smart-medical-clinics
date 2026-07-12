import React, { useState } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import {
  LayoutDashboard, Calendar, Users, Building2, Stethoscope,
  Bell, Menu, X, LogOut, ChevronRight, Tag, AlertTriangle,
  CreditCard, User, Settings, Activity, Heart
} from 'lucide-react';

const navConfig = {
  patient: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'My Appointments', icon: Calendar, path: '/my-appointments' },
    { label: 'Find Clinics', icon: Building2, path: '/clinics' },
    { label: 'Find Doctors', icon: Stethoscope, path: '/doctors' },
    { label: 'Emergency', icon: AlertTriangle, path: '/emergency', danger: true },
    { label: 'AI Assistant', icon: Activity, path: '/ai-assistant' },
    { label: 'Payments', icon: CreditCard, path: '/payment-history' },
    { label: 'Profile', icon: User, path: '/profile' },
  ],
  doctor: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/doctor' },
    { label: 'Appointments', icon: Calendar, path: '/doctor/appointments' },
    { label: 'My Profile', icon: User, path: '/doctor/profile' },
  ],
  admin: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
    { label: 'Users', icon: Users, path: '/admin/users' },
    { label: 'Clinics', icon: Building2, path: '/admin/clinics' },
    { label: 'Doctors', icon: Stethoscope, path: '/admin/doctors' },
    { label: 'Categories', icon: Tag, path: '/admin/categories' },
  ],
  clinic_manager: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/clinic-manager' },
    { label: 'Appointments', icon: Calendar, path: '/clinic-manager/appointments' },
    { label: 'Emergency Requests', icon: AlertTriangle, path: '/clinic-manager/emergency', danger: true },
    { label: 'Clinic Settings', icon: Settings, path: '/clinic-manager/settings' },
  ],
};

const roleLabels = {
  patient: 'Patient Portal',
  doctor: 'Doctor Portal',
  admin: 'Admin Panel',
  clinic_manager: 'Clinic Manager',
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { notifications } = useSocket();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const navItems = navConfig[user?.role] || [];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const Sidebar = ({ mobile = false }) => (
    <div className={`flex flex-col h-full bg-white ${mobile ? '' : 'border-r border-gray-100'}`}>
      {/* Logo */}
      <div className="p-5 border-b border-gray-100">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
            <Heart className="w-5 h-5 text-white fill-current" />
          </div>
          <div>
            <p className="font-bold text-gray-900 text-sm leading-none">Smart Medical</p>
            <p className="text-primary-600 text-xs font-medium mt-0.5">{roleLabels[user?.role]}</p>
          </div>
        </Link>
      </div>

      {/* User info */}
      <div className="p-4 mx-3 mt-3 bg-gradient-to-br from-primary-50 to-blue-50 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center overflow-hidden flex-shrink-0">
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-primary-700 font-bold text-sm">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 text-sm truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => mobile && setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group
                ${isActive
                  ? item.danger
                    ? 'bg-red-50 text-red-700'
                    : 'bg-primary-50 text-primary-700'
                  : item.danger
                  ? 'text-red-600 hover:bg-red-50'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
            >
              <item.icon className={`w-4.5 h-4.5 flex-shrink-0 ${isActive ? (item.danger ? 'text-red-600' : 'text-primary-600') : ''}`} size={18} />
              <span className="flex-1">{item.label}</span>
              {isActive && <ChevronRight size={14} className="opacity-50" />}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-2xl z-10">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <span className="font-bold text-gray-900">Menu</span>
              <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-lg hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-100 px-4 sm:px-6 py-3.5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-gray-600 hover:bg-gray-100"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="font-semibold text-gray-900 text-base leading-none">
                {navItems.find((n) => n.path === location.pathname)?.label || 'Dashboard'}
              </h1>
              <p className="text-xs text-gray-400 mt-0.5">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2.5 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold leading-none">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                    <span className="font-semibold text-gray-900 text-sm">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-medium">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-gray-400 text-sm">
                        <Bell size={24} className="mx-auto mb-2 opacity-30" />
                        No notifications yet
                      </div>
                    ) : (
                      notifications.slice(0, 10).map((n, i) => (
                        <div key={i} className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors ${n.isEmergency ? 'bg-red-50' : ''}`}>
                          <p className={`text-sm font-medium ${n.isEmergency ? 'text-red-700' : 'text-gray-800'}`}>
                            {n.isEmergency ? '🚨 ' : ''}{n.title || n.message}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

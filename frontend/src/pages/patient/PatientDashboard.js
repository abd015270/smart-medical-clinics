import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { appointmentsAPI, notificationsAPI } from '../../services/api';
import { Calendar, Clock, Building2, AlertTriangle, CreditCard, Activity, ChevronRight, CheckCircle, XCircle, Loader } from 'lucide-react';
import { format, isToday, isTomorrow } from 'date-fns';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  rejected: 'bg-gray-100 text-gray-700',
};

const statusIcons = {
  pending: <Loader size={14} className="animate-spin" />,
  confirmed: <CheckCircle size={14} />,
  completed: <CheckCircle size={14} />,
  cancelled: <XCircle size={14} />,
  rejected: <XCircle size={14} />,
};

const PatientDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      appointmentsAPI.getMy({ limit: 5 }),
      notificationsAPI.getAll(),
    ]).then(([apptRes, notifRes]) => {
      setAppointments(apptRes.data.data || []);
      setNotifications(notifRes.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const upcoming = appointments.filter((a) => ['pending', 'confirmed'].includes(a.status) && new Date(a.date) >= new Date());
  const formatDate = (date) => {
    const d = new Date(date);
    if (isToday(d)) return 'Today';
    if (isTomorrow(d)) return 'Tomorrow';
    return format(d, 'MMM dd, yyyy');
  };

  const quickActions = [
    { label: 'Find Clinics', icon: Building2, to: '/clinics', color: 'bg-blue-500', desc: 'Browse & book' },
    { label: 'AI Assistant', icon: Activity, to: '/ai-assistant', color: 'bg-purple-500', desc: 'Symptom check' },
    { label: 'Emergency', icon: AlertTriangle, to: '/emergency', color: 'bg-red-500', desc: 'Urgent care' },
    { label: 'My Payments', icon: CreditCard, to: '/payment-history', color: 'bg-green-500', desc: 'View history' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-br from-primary-600 to-blue-600 rounded-2xl p-6 text-white">
        <p className="text-blue-200 text-sm font-medium mb-1">Welcome back 👋</p>
        <h2 className="text-2xl font-bold mb-1">{user?.firstName} {user?.lastName}</h2>
        <p className="text-blue-100 text-sm">
          {upcoming.length > 0
            ? `You have ${upcoming.length} upcoming appointment${upcoming.length > 1 ? 's' : ''}`
            : 'No upcoming appointments — book one today!'}
        </p>
        <div className="mt-4 flex gap-3">
          <Link to="/clinics" className="bg-white text-primary-700 hover:bg-blue-50 px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
            Book Appointment
          </Link>
          <Link to="/my-appointments" className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
            View All
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {quickActions.map((action) => (
          <Link key={action.to} to={action.to}
            className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-card-hover hover:-translate-y-0.5 transition-all group">
            <div className={`w-10 h-10 ${action.color} rounded-xl flex items-center justify-center mb-3`}>
              <action.icon className="w-5 h-5 text-white" />
            </div>
            <p className="font-semibold text-gray-900 text-sm group-hover:text-primary-600 transition-colors">{action.label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{action.desc}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Upcoming Appointments */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Calendar size={18} className="text-primary-600" /> Upcoming Appointments
            </h3>
            <Link to="/my-appointments" className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
              View all <ChevronRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : upcoming.length === 0 ? (
            <div className="p-8 text-center">
              <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500 text-sm font-medium">No upcoming appointments</p>
              <Link to="/clinics" className="text-primary-600 text-sm mt-2 inline-block hover:text-primary-700 font-medium">
                Book your first appointment →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {upcoming.map((appt) => (
                <div key={appt._id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-5 h-5 text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm truncate">
                        Dr. {appt.doctor?.user?.firstName} {appt.doctor?.user?.lastName}
                      </p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Calendar size={11} /> {formatDate(appt.date)}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock size={11} /> {appt.timeSlot?.startTime}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[appt.status]}`}>
                        {statusIcons[appt.status]} {appt.status}
                      </span>
                      <span className="text-xs font-mono text-gray-400">{appt.appointmentNumber}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
            <h3 className="font-bold text-gray-900">Recent Activity</h3>
            <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-medium">
              {notifications.filter((n) => !n.isRead).length} new
            </span>
          </div>
          {loading ? (
            <div className="p-4 space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-400 text-sm">No activity yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
              {notifications.slice(0, 8).map((notif) => (
                <div key={notif._id} className={`px-5 py-3.5 ${!notif.isRead ? 'bg-blue-50/50' : ''}`}>
                  <p className="text-sm font-medium text-gray-800 leading-snug">{notif.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{notif.message?.slice(0, 60)}{notif.message?.length > 60 ? '...' : ''}</p>
                  <p className="text-xs text-gray-300 mt-1">{format(new Date(notif.createdAt), 'MMM dd HH:mm')}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;

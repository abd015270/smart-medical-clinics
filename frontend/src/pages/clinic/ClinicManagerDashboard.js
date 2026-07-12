import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { clinicsAPI, emergencyAPI } from '../../services/api';
import { Calendar, AlertTriangle, CheckCircle, Clock, DollarSign, Users } from 'lucide-react';
import { format } from 'date-fns';

const ClinicManagerDashboard = () => {
  const { user } = useAuth();
  const [clinic, setClinic] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentEmergencies, setRecentEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clinicsAPI.getAll({ limit: 100 }).then(async ({ data }) => {
      const myClinic = (data.data || [])[0];
      if (myClinic) {
        setClinic(myClinic);
        const [statsRes, erRes] = await Promise.all([
          clinicsAPI.getStats(myClinic._id),
          emergencyAPI.getClinicEmergencies(myClinic._id, { limit: 5 }).catch(() => ({ data: { data: [] } })),
        ]);
        setStats(statsRes.data.data);
        setRecentEmergencies(erRes.data.data || []);
      }
    }).finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: "Today's Appointments", value: stats?.todayAppointments ?? 0, icon: Calendar, color: 'bg-blue-500' },
    { label: 'Pending Approval', value: stats?.pendingAppointments ?? 0, icon: Clock, color: 'bg-yellow-500' },
    { label: 'Completed Visits', value: stats?.completedAppointments ?? 0, icon: CheckCircle, color: 'bg-green-500' },
    { label: 'Emergency Requests', value: stats?.emergencyCount ?? 0, icon: AlertTriangle, color: 'bg-red-500' },
    { label: 'Total Appointments', value: stats?.totalAppointments ?? 0, icon: Users, color: 'bg-purple-500' },
    { label: 'Total Revenue', value: `$${(stats?.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: 'bg-emerald-500' },
  ];

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => <div key={i} className="h-24 bg-white rounded-2xl border border-gray-100 animate-pulse" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-teal-600 to-primary-700 rounded-2xl p-6 text-white">
        <p className="text-teal-200 text-sm font-medium">Clinic Manager Dashboard</p>
        <h2 className="text-2xl font-bold mt-1">{clinic?.name || 'Your Clinic'}</h2>
        <p className="text-teal-100 text-sm mt-1">{clinic?.location?.address}</p>
        <div className="flex items-center gap-2 mt-3">
          <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-green-400/30 text-green-100">● Active</span>
          {clinic?.emergencyAvailable && (
            <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-red-400/30 text-red-100">🚨 Emergency Available</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-gray-500 font-medium">{s.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{s.value}</p>
              </div>
              <div className={`w-10 h-10 ${s.color} rounded-xl flex items-center justify-center`}>
                <s.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {recentEmergencies.length > 0 && (
        <div className="bg-red-50 border-2 border-red-100 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 bg-red-100/50 flex items-center gap-2">
            <AlertTriangle size={18} className="text-red-600" />
            <h3 className="font-bold text-red-800">Recent Emergency Requests</h3>
          </div>
          <div className="divide-y divide-red-100">
            {recentEmergencies.map((er) => (
              <div key={er._id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-red-700">{er.emergencyNumber}</p>
                  <p className="text-sm text-red-600">{er.patient?.firstName} {er.patient?.lastName}</p>
                  <p className="text-xs text-red-400 mt-0.5">{er.description?.slice(0, 60)}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${er.status === 'pending' ? 'bg-red-200 text-red-800' : 'bg-green-100 text-green-700'}`}>{er.status}</span>
                  <p className="text-xs text-gray-400 mt-1">{format(new Date(er.createdAt), 'MMM dd HH:mm')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default ClinicManagerDashboard;

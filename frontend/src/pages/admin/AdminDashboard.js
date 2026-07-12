import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import {
  Users, Building2, Stethoscope, Calendar, AlertTriangle,
  DollarSign, TrendingUp, Activity, Award, BarChart2
} from 'lucide-react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const StatCard = ({ icon: Icon, label, value, color, sub, change }) => (
  <div className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-card transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value?.toLocaleString() ?? '—'}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
      <div className={`w-11 h-11 ${color} rounded-xl flex items-center justify-center`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
    </div>
    {change !== undefined && (
      <div className="mt-3 flex items-center gap-1.5">
        <TrendingUp size={13} className="text-green-500" />
        <span className="text-xs text-green-600 font-medium">+{change}% this month</span>
      </div>
    )}
  </div>
);

const BarChartSimple = ({ data, label, color = 'bg-primary-500' }) => {
  const max = Math.max(...data.map((d) => d.count || d.total || 0), 1);
  return (
    <div>
      <p className="text-sm font-semibold text-gray-700 mb-4">{label}</p>
      <div className="flex items-end gap-2 h-32">
        {data.slice(-6).map((item, i) => {
          const val = item.count || item.total || 0;
          const height = Math.max((val / max) * 100, 3);
          const month = item._id ? MONTHS[(item._id.month || 1) - 1] : `Item ${i + 1}`;
          return (
            <div key={i} className="flex flex-col items-center gap-1 flex-1">
              <span className="text-xs text-gray-500">{val.toLocaleString()}</span>
              <div className={`w-full ${color} rounded-t-lg transition-all`} style={{ height: `${height}%`, minHeight: '4px' }} />
              <span className="text-xs text-gray-400">{month}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats()
      .then(({ data }) => setStats(data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => <div key={i} className="h-28 bg-white rounded-2xl border border-gray-100 animate-pulse" />)}
      </div>
    </div>
  );

  const ov = stats?.overview || {};

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Users" value={ov.totalUsers} color="bg-blue-500" change={12} />
        <StatCard icon={Users} label="Patients" value={ov.totalPatients} color="bg-purple-500" sub={`${ov.totalDoctors} doctors`} />
        <StatCard icon={Building2} label="Clinics" value={ov.totalClinics} color="bg-teal-500" />
        <StatCard icon={Calendar} label="Appointments" value={ov.totalAppointments} color="bg-orange-500" change={8} />
        <StatCard icon={AlertTriangle} label="Emergencies" value={ov.totalEmergencies} color="bg-red-500" />
        <StatCard icon={DollarSign} label="Total Revenue" value={`$${(ov.totalRevenue || 0).toLocaleString()}`} color="bg-green-500" change={15} />
        <StatCard icon={Stethoscope} label="Doctors" value={ov.totalDoctors} color="bg-indigo-500" />
        <StatCard icon={Activity} label="Completion Rate" value={`${ov.totalAppointments ? Math.round((ov.completedAppointments / ov.totalAppointments) * 100) : 0}%`} color="bg-pink-500" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Appointments */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-6">
            <BarChart2 size={18} className="text-primary-600" /> Monthly Appointments
          </h3>
          {stats?.monthlyAppointments?.length > 0 ? (
            <BarChartSimple data={stats.monthlyAppointments} label="" color="bg-primary-500" />
          ) : (
            <div className="h-32 flex items-center justify-center text-gray-300 text-sm">No data available</div>
          )}
        </div>

        {/* Monthly Revenue */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-6">
            <DollarSign size={18} className="text-green-600" /> Monthly Revenue
          </h3>
          {stats?.monthlyRevenue?.length > 0 ? (
            <BarChartSimple
              data={stats.monthlyRevenue.map((d) => ({ ...d, count: d.total }))}
              label="" color="bg-green-500" />
          ) : (
            <div className="h-32 flex items-center justify-center text-gray-300 text-sm">No data available</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most Requested Specialties */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-5">
            <Award size={18} className="text-purple-600" /> Most Requested Specialties
          </h3>
          {!stats?.specialtyStats?.length ? (
            <p className="text-gray-400 text-sm text-center py-6">No data yet</p>
          ) : (
            <div className="space-y-3">
              {stats.specialtyStats.map((item, i) => {
                const max = stats.specialtyStats[0]?.count || 1;
                const pct = Math.round((item.count / max) * 100);
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">{item._id}</span>
                      <span className="text-sm font-bold text-gray-900">{item.count}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full transition-all"
                        style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Most Active Clinics */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-5">
            <Building2 size={18} className="text-teal-600" /> Most Active Clinics
          </h3>
          {!stats?.clinicStats?.length ? (
            <p className="text-gray-400 text-sm text-center py-6">No data yet</p>
          ) : (
            <div className="space-y-3">
              {stats.clinicStats.map((item, i) => {
                const max = stats.clinicStats[0]?.count || 1;
                const pct = Math.round((item.count / max) * 100);
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">{item.clinicName}</span>
                      <span className="text-sm font-bold text-gray-900">{item.count} appts</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-teal-500 to-green-500 rounded-full"
                        style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

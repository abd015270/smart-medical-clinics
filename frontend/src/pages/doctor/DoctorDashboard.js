import React, { useState, useEffect } from 'react';
import { doctorsAPI } from '../../services/api';
import { Calendar, Users, CheckCircle, Clock, Star, User, Stethoscope } from 'lucide-react';
import { format } from 'date-fns';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
  completed: 'bg-green-100 text-green-700 border-green-200',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
};

const DoctorDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorsAPI.getDashboard()
      .then(({ data: res }) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    { label: "Today's Patients", value: data?.todayCount ?? 0, icon: Users, color: 'bg-blue-500' },
    { label: 'Pending Approval', value: data?.pendingCount ?? 0, icon: Clock, color: 'bg-yellow-500' },
    { label: 'Completed', value: data?.completedCount ?? 0, icon: CheckCircle, color: 'bg-green-500' },
    { label: 'Total Appointments', value: data?.totalCount ?? 0, icon: Calendar, color: 'bg-purple-500' },
  ];

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-white rounded-2xl border border-gray-100 animate-pulse" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Doctor Profile Banner */}
      {data?.doctor && (
        <div className="bg-gradient-to-br from-primary-700 to-blue-600 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center overflow-hidden">
              <Stethoscope className="w-8 h-8 text-white" />
            </div>
            <div>
              <p className="text-blue-200 text-sm">Doctor Dashboard</p>
              <h2 className="text-xl font-bold mt-0.5">
                {data.doctor.specialty?.name} Specialist
              </h2>
              <div className="flex items-center gap-3 mt-1.5 text-blue-100 text-sm">
                <span>{data.doctor.experience} years experience</span>
                <span>•</span>
                <span>${data.doctor.consultationFee}/consultation</span>
                {data.doctor.rating > 0 && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Star size={14} className="text-yellow-300 fill-current" />
                      {data.doctor.rating}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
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

      {/* Today's Schedule */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <Calendar size={18} className="text-primary-600" />
            Today's Schedule — {format(new Date(), 'EEEE, MMMM d')}
          </h3>
          <span className="text-xs bg-primary-100 text-primary-700 px-2.5 py-1 rounded-full font-medium">
            {data?.todaySchedule?.length || 0} appointments
          </span>
        </div>

        {!data?.todaySchedule?.length ? (
          <div className="py-12 text-center">
            <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 text-sm font-medium">No appointments today</p>
            <p className="text-gray-400 text-xs mt-1">Enjoy your free day!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {data.todaySchedule.map((appt) => (
              <div key={appt._id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                {/* Time */}
                <div className="text-center w-16 flex-shrink-0">
                  <p className="text-sm font-bold text-primary-600">{appt.timeSlot?.startTime}</p>
                  <p className="text-xs text-gray-400">{appt.timeSlot?.endTime}</p>
                </div>

                {/* Patient */}
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {appt.patient?.avatar ? (
                    <img src={appt.patient.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <User size={18} className="text-gray-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">
                    {appt.patient?.firstName} {appt.patient?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {appt.patient?.phone} • #{appt.appointmentNumber}
                  </p>
                  {appt.symptoms && (
                    <p className="text-xs text-gray-400 mt-1 truncate">{appt.symptoms}</p>
                  )}
                </div>

                <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${statusColors[appt.status] || statusColors.pending}`}>
                  {appt.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;

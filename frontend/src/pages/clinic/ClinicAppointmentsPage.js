import React, { useState, useEffect } from 'react';
import { appointmentsAPI } from '../../services/api';
import { Calendar, Clock, User, X, Check } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const statusConfig = {
  pending: { color: 'bg-yellow-100 text-yellow-700', label: 'Pending' },
  confirmed: { color: 'bg-blue-100 text-blue-700', label: 'Confirmed' },
  completed: { color: 'bg-green-100 text-green-700', label: 'Completed' },
  cancelled: { color: 'bg-red-100 text-red-700', label: 'Cancelled' },
  rejected: { color: 'bg-gray-100 text-gray-600', label: 'Rejected' },
};

const ClinicAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (statusFilter) params.status = statusFilter;
      if (dateFilter) params.date = dateFilter;
      const { data } = await appointmentsAPI.getDoctorAppointments(params);
      setAppointments(data.data || []);
      setTotal(data.pagination?.total || 0);
    } catch { setAppointments([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page, statusFilter, dateFilter]);

  const updateStatus = async (id, status) => {
    try {
      await appointmentsAPI.updateStatus(id, { status });
      toast.success(`Appointment ${status}`);
      fetch();
    } catch { toast.error('Update failed'); }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Clinic Appointments</h2>
        <p className="text-sm text-gray-500">{total} total</p>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-wrap gap-3">
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white">
          <option value="">All Status</option>
          {Object.entries(statusConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <input type="date" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
        {(statusFilter || dateFilter) && (
          <button onClick={() => { setStatusFilter(''); setDateFilter(''); }}
            className="flex items-center gap-1 text-sm text-red-600 px-3 hover:bg-red-50 rounded-xl"><X size={14} /> Clear</button>
        )}
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div>
        ) : appointments.length === 0 ? (
          <div className="py-16 text-center"><Calendar className="w-12 h-12 text-gray-200 mx-auto mb-3" /><p className="text-gray-500">No appointments found</p></div>
        ) : (
          <div className="divide-y divide-gray-50">
            {appointments.map((appt) => {
              const sc = statusConfig[appt.status] || statusConfig.pending;
              return (
                <div key={appt._id} className="px-5 py-4 flex items-center gap-4 hover:bg-gray-50">
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                    <User size={16} className="text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm">{appt.patient?.firstName} {appt.patient?.lastName}</p>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Calendar size={11} />{format(new Date(appt.date), 'MMM dd')}</span>
                      <span className="flex items-center gap-1"><Clock size={11} />{appt.timeSlot?.startTime}</span>
                      <span className="font-mono">{appt.appointmentNumber}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${sc.color}`}>{sc.label}</span>
                    {appt.status === 'pending' && (
                      <>
                        <button onClick={() => updateStatus(appt._id, 'confirmed')} className="p-1.5 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg"><Check size={14} /></button>
                        <button onClick={() => updateStatus(appt._id, 'rejected')} className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg"><X size={14} /></button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
export default ClinicAppointmentsPage;

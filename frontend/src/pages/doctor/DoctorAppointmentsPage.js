import React, { useState, useEffect, useCallback } from 'react';
import { appointmentsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Calendar, Check, X, Clock, User, FileText, Search, Filter } from 'lucide-react';
import { format } from 'date-fns';

const statusConfig = {
  pending: { color: 'bg-yellow-100 text-yellow-700', label: 'Pending' },
  confirmed: { color: 'bg-blue-100 text-blue-700', label: 'Confirmed' },
  completed: { color: 'bg-green-100 text-green-700', label: 'Completed' },
  cancelled: { color: 'bg-red-100 text-red-700', label: 'Cancelled' },
  rejected: { color: 'bg-gray-100 text-gray-700', label: 'Rejected' },
};

const DoctorAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [notes, setNotes] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [prescription, setPrescription] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (statusFilter) params.status = statusFilter;
      if (dateFilter) params.date = dateFilter;
      const { data } = await appointmentsAPI.getDoctorAppointments(params);
      setAppointments(data.data || []);
      setTotal(data.pagination?.total || 0);
    } finally { setLoading(false); }
  }, [page, statusFilter, dateFilter]);

  useEffect(() => { fetch(); }, [fetch]);

  const updateStatus = async (id, status, extra = {}) => {
    setActionLoading(true);
    try {
      await appointmentsAPI.updateStatus(id, { status, ...extra });
      toast.success(`Appointment ${status}`);
      setSelectedAppt(null);
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setActionLoading(false); }
  };

  const handleComplete = async () => {
    if (!selectedAppt) return;
    await updateStatus(selectedAppt._id, 'completed', {
      medicalNotes: notes,
      diagnosis,
      prescription,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">My Appointments</h2>
          <p className="text-sm text-gray-500">{total} total</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-wrap gap-3">
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white">
          <option value="">All Status</option>
          {Object.entries(statusConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <input type="date" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500" />
        {(statusFilter || dateFilter) && (
          <button onClick={() => { setStatusFilter(''); setDateFilter(''); setPage(1); }}
            className="flex items-center gap-1 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-xl">
            <X size={14} /> Clear
          </button>
        )}
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : appointments.length === 0 ? (
          <div className="py-16 text-center">
            <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500">No appointments found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {appointments.map((appt) => {
              const sc = statusConfig[appt.status] || statusConfig.pending;
              return (
                <div key={appt._id} className="px-5 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    {/* Patient */}
                    <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {appt.patient?.avatar ? <img src={appt.patient.avatar} alt="" className="w-full h-full object-cover" /> : <User size={18} className="text-gray-400" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm">
                        {appt.patient?.firstName} {appt.patient?.lastName}
                      </p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Calendar size={11} /> {format(new Date(appt.date), 'MMM dd, yyyy')}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock size={11} /> {appt.timeSlot?.startTime}
                        </span>
                        <span className="text-xs font-mono text-gray-400">{appt.appointmentNumber}</span>
                      </div>
                      {appt.symptoms && <p className="text-xs text-gray-400 mt-1 truncate max-w-xs">{appt.symptoms}</p>}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${sc.color}`}>{sc.label}</span>

                      {appt.status === 'pending' && (
                        <>
                          <button onClick={() => updateStatus(appt._id, 'confirmed')}
                            disabled={actionLoading}
                            className="p-1.5 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg transition-colors disabled:opacity-50">
                            <Check size={15} />
                          </button>
                          <button onClick={() => updateStatus(appt._id, 'rejected')}
                            disabled={actionLoading}
                            className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50">
                            <X size={15} />
                          </button>
                        </>
                      )}
                      {appt.status === 'confirmed' && (
                        <button onClick={() => { setSelectedAppt(appt); setNotes(''); setDiagnosis(''); setPrescription(''); }}
                          className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium px-2.5">
                          <FileText size={13} /> Notes
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {total > 15 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">Page {page} of {Math.ceil(total / 15)}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40">Prev</button>
              <button onClick={() => setPage((p) => p + 1)} disabled={page >= Math.ceil(total / 15)}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Medical Notes Modal */}
      {selectedAppt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Medical Notes</h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  {selectedAppt.patient?.firstName} {selectedAppt.patient?.lastName} — {selectedAppt.appointmentNumber}
                </p>
              </div>
              <button onClick={() => setSelectedAppt(null)} className="p-2 hover:bg-gray-100 rounded-xl"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Medical Notes</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
                  placeholder="Write your clinical notes..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Diagnosis</label>
                <textarea value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} rows={2}
                  placeholder="Diagnosis..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Prescription</label>
                <textarea value={prescription} onChange={(e) => setPrescription(e.target.value)} rows={2}
                  placeholder="Prescription / medications..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setSelectedAppt(null)}
                className="flex-1 border border-gray-200 text-gray-700 py-3 rounded-xl text-sm font-medium hover:bg-gray-50">Cancel</button>
              <button onClick={handleComplete} disabled={actionLoading}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2">
                <Check size={15} /> {actionLoading ? 'Saving...' : 'Complete Appointment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorAppointmentsPage;

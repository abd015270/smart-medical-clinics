import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { appointmentsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Calendar, Clock, Building2, User, X, CreditCard, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

const statusConfig = {
  pending: { color: 'bg-yellow-100 text-yellow-700', label: 'Pending' },
  confirmed: { color: 'bg-blue-100 text-blue-700', label: 'Confirmed' },
  completed: { color: 'bg-green-100 text-green-700', label: 'Completed' },
  cancelled: { color: 'bg-red-100 text-red-700', label: 'Cancelled' },
  rejected: { color: 'bg-gray-100 text-gray-600', label: 'Rejected' },
};

const MyAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [cancelling, setCancelling] = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (status) params.status = status;
      const { data } = await appointmentsAPI.getMy(params);
      setAppointments(data.data || []);
      setTotal(data.pagination?.total || 0);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page, status]);

  const cancelAppt = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    setCancelling(id);
    try {
      await appointmentsAPI.cancel(id, 'Cancelled by patient');
      toast.success('Appointment cancelled');
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    } finally { setCancelling(null); }
  };

  const tabs = [
    { value: '', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">My Appointments</h2>
          <p className="text-sm text-gray-500">{total} total appointments</p>
        </div>
        <Link to="/clinics" className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold">
          + Book New
        </Link>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1.5 bg-gray-100 p-1 rounded-2xl overflow-x-auto">
        {tabs.map((tab) => (
          <button key={tab.value} onClick={() => { setStatus(tab.value); setPage(1); }}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${status === tab.value ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-white rounded-2xl border border-gray-100 animate-pulse" />)}
        </div>
      ) : appointments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 py-16 text-center">
          <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No appointments found</p>
          <Link to="/clinics" className="text-primary-600 text-sm mt-2 inline-block hover:text-primary-700">Book your first appointment →</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => {
            const sc = statusConfig[appt.status] || statusConfig.pending;
            const canCancel = ['pending', 'confirmed'].includes(appt.status) && new Date(appt.date) > new Date();
            return (
              <div key={appt._id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-card transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-6 h-6 text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <p className="font-bold text-gray-900">
                          Dr. {appt.doctor?.user?.firstName} {appt.doctor?.user?.lastName}
                        </p>
                        <p className="text-sm text-primary-600 font-medium">{appt.doctor?.specialty?.name}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${sc.color}`}>{sc.label}</span>
                        <span className="text-xs font-mono text-gray-400">{appt.appointmentNumber}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 mb-3">
                      <span className="flex items-center gap-1.5"><Calendar size={13} />{format(new Date(appt.date), 'EEE, MMM dd yyyy')}</span>
                      <span className="flex items-center gap-1.5"><Clock size={13} />{appt.timeSlot?.startTime} – {appt.timeSlot?.endTime}</span>
                      <span className="flex items-center gap-1.5"><Building2 size={13} />{appt.clinic?.name}</span>
                    </div>
                    {appt.symptoms && <p className="text-xs text-gray-400 bg-gray-50 px-3 py-2 rounded-lg mb-3">{appt.symptoms}</p>}
                    {appt.medicalNotes && (
                      <div className="bg-blue-50 px-3 py-2 rounded-lg mb-3">
                        <p className="text-xs font-semibold text-blue-700 mb-1">Doctor Notes:</p>
                        <p className="text-xs text-blue-600">{appt.medicalNotes}</p>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      {canCancel && (
                        <button onClick={() => cancelAppt(appt._id)} disabled={cancelling === appt._id}
                          className="flex items-center gap-1.5 text-xs text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50">
                          <X size={13} /> {cancelling === appt._id ? 'Cancelling...' : 'Cancel'}
                        </button>
                      )}
                      {appt.status === 'confirmed' && !appt.isPaid && appt.paymentAmount > 0 && (
                        <Link to={`/payment/${appt._id}`}
                          className="flex items-center gap-1.5 text-xs text-green-600 hover:bg-green-50 px-3 py-1.5 rounded-lg transition-colors font-medium">
                          <CreditCard size={13} /> Pay ${appt.paymentAmount}
                        </Link>
                      )}
                      {appt.isPaid && (
                        <span className="flex items-center gap-1.5 text-xs text-green-600 font-medium px-3 py-1.5">
                          ✓ Paid
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {total > 10 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
            className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 disabled:opacity-40">Prev</button>
          <span className="px-4 py-2 text-sm text-gray-500">Page {page} of {Math.ceil(total / 10)}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={page >= Math.ceil(total / 10)}
            className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
};
export default MyAppointmentsPage;

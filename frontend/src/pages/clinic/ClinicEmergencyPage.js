import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { clinicsAPI, emergencyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { AlertTriangle, Clock, User, Check } from 'lucide-react';
import { format } from 'date-fns';

const statusConfig = {
  pending: { color: 'bg-red-100 text-red-700', label: 'Pending' },
  acknowledged: { color: 'bg-blue-100 text-blue-700', label: 'Acknowledged' },
  in_progress: { color: 'bg-orange-100 text-orange-700', label: 'In Progress' },
  resolved: { color: 'bg-green-100 text-green-700', label: 'Resolved' },
};

const ClinicEmergencyPage = () => {
  const { user } = useAuth();
  const [clinicId, setClinicId] = useState(null);
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clinicsAPI.getAll({ limit: 100 }).then(({ data }) => {
      const c = (data.data || [])[0];
      if (c) setClinicId(c._id);
    });
  }, []);

  const fetchData = useCallback(async () => {
    if (!clinicId) return;
    setLoading(true);
    try {
      const { data } = await emergencyAPI.getClinicEmergencies(clinicId, {});
      setEmergencies(data.data || []);
    } finally { setLoading(false); }
  }, [clinicId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const update = async (id, status) => {
    try {
      await emergencyAPI.updateStatus(id, { status });
      toast.success(`Marked as ${status}`);
      fetchData();
    } catch { toast.error('Update failed'); }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Emergency Requests</h2>
        <p className="text-sm text-gray-500">{emergencies.length} total</p>
      </div>
      <div className="space-y-3">
        {loading ? (
          [...Array(3)].map((_, i) => <div key={i} className="h-28 bg-white rounded-2xl border border-gray-100 animate-pulse" />)
        ) : emergencies.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 py-16 text-center">
            <AlertTriangle className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500">No emergency requests</p>
          </div>
        ) : emergencies.map((er) => {
          const sc = statusConfig[er.status] || statusConfig.pending;
          return (
            <div key={er._id} className={`bg-white rounded-2xl border-2 p-5 ${er.status === 'pending' ? 'border-red-200' : 'border-gray-100'}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-black text-red-700 text-lg">{er.emergencyNumber}</p>
                  <p className="text-sm font-semibold text-gray-900 mt-0.5">{er.patient?.firstName} {er.patient?.lastName}</p>
                  {er.patient?.phone && <p className="text-xs text-gray-500">{er.patient.phone}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${sc.color}`}>{sc.label}</span>
                  <p className="text-xs text-gray-400">{format(new Date(er.createdAt), 'MMM dd HH:mm')}</p>
                </div>
              </div>
              <p className="text-sm text-gray-700 mb-4 bg-gray-50 px-3 py-2 rounded-lg">{er.description}</p>
              <div className="flex gap-2">
                {er.status === 'pending' && (
                  <button onClick={() => update(er._id, 'acknowledged')}
                    className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium">
                    <Check size={14} /> Acknowledge
                  </button>
                )}
                {er.status === 'acknowledged' && (
                  <button onClick={() => update(er._id, 'in_progress')}
                    className="flex items-center gap-1.5 bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-medium">
                    Mark In Progress
                  </button>
                )}
                {er.status === 'in_progress' && (
                  <button onClick={() => update(er._id, 'resolved')}
                    className="flex items-center gap-1.5 bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-medium">
                    <Check size={14} /> Resolve
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default ClinicEmergencyPage;

import React, { useState, useEffect } from 'react';
import { clinicsAPI, emergencyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { AlertTriangle, MapPin, Clock, CheckCircle, Building2 } from 'lucide-react';
import { format } from 'date-fns';

const severityConfig = {
  low: { color: 'bg-yellow-100 text-yellow-700', label: 'Low' },
  medium: { color: 'bg-orange-100 text-orange-700', label: 'Medium' },
  high: { color: 'bg-red-100 text-red-700', label: 'High' },
  critical: { color: 'bg-red-200 text-red-900', label: 'Critical' },
};
const statusConfig = {
  pending: { color: 'bg-yellow-100 text-yellow-700', label: 'Pending' },
  acknowledged: { color: 'bg-blue-100 text-blue-700', label: 'Acknowledged' },
  in_progress: { color: 'bg-orange-100 text-orange-700', label: 'In Progress' },
  resolved: { color: 'bg-green-100 text-green-700', label: 'Resolved' },
  cancelled: { color: 'bg-gray-100 text-gray-600', label: 'Cancelled' },
};

const EmergencyPage = () => {
  const [clinics, setClinics] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [histLoading, setHistLoading] = useState(true);
  const [form, setForm] = useState({ clinicId: '', description: '', severity: 'high' });
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState('new');

  useEffect(() => {
    clinicsAPI.getAll({ limit: 100 }).then(({ data }) =>
      setClinics((data.data || []).filter((c) => c.emergencyAvailable))
    );
    emergencyAPI.getMy().then(({ data }) => setHistory(data.data || [])).finally(() => setHistLoading(false));
  }, []);

  const submit = async () => {
    if (!form.clinicId || !form.description.trim()) { toast.error('Please select a clinic and describe your emergency'); return; }
    setLoading(true);
    try {
      const { data } = await emergencyAPI.create(form);
      setResult(data.data);
      setHistory((prev) => [data.data, ...prev]);
      toast.success('Emergency request sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send');
    } finally { setLoading(false); }
  };

  const inp = "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500";

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Emergency Services</h2>
        <p className="text-sm text-gray-500">Request emergency care — the clinic will prepare before your arrival</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl">
        {[{ v: 'new', l: 'New Request' }, { v: 'history', l: 'My History' }].map((t) => (
          <button key={t.v} onClick={() => setActiveTab(t.v)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === t.v ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {t.l}
          </button>
        ))}
      </div>

      {activeTab === 'new' && (
        <>
          {result ? (
            <div className="bg-white rounded-2xl border-2 border-red-100 p-8 text-center animate-slide-up">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Emergency Sent!</h3>
              <p className="text-gray-500 mb-6">The clinic has been notified and is preparing for your arrival.</p>
              <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 mb-6">
                <p className="text-xs text-red-500 font-medium mb-1">Your Emergency Number</p>
                <p className="text-4xl font-black text-red-700 tracking-widest">{result.emergencyNumber}</p>
                <p className="text-xs text-red-400 mt-2">Show this number at the clinic entrance</p>
              </div>
              <button onClick={() => setResult(null)}
                className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-xl font-bold text-sm">
                Make Another Request
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border-2 border-red-100 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center">
                  <AlertTriangle className="text-red-600" size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">Request Emergency Care</h3>
                  <p className="text-sm text-gray-500">Available 24/7 for urgent medical situations</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Select Clinic *</label>
                  <select className={inp} value={form.clinicId} onChange={(e) => setForm({ ...form, clinicId: e.target.value })}>
                    <option value="">Choose nearest clinic...</option>
                    {clinics.map((c) => (
                      <option key={c._id} value={c._id}>{c.name} — {c.location?.city || c.location?.address}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Describe Your Emergency *</label>
                  <textarea rows={4} className={`${inp} resize-none`}
                    placeholder="Describe your symptoms or emergency situation in detail..."
                    value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Severity Level</label>
                  <div className="grid grid-cols-4 gap-2">
                    {Object.entries(severityConfig).map(([val, cfg]) => (
                      <button key={val} onClick={() => setForm({ ...form, severity: val })}
                        className={`py-2.5 rounded-xl text-xs font-bold border-2 transition-all ${form.severity === val ? 'border-red-500 bg-red-50' : 'border-gray-100 bg-gray-50 hover:border-red-200'}`}>
                        {cfg.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button onClick={submit} disabled={loading}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white py-4 rounded-xl font-black text-base transition-colors flex items-center justify-center gap-2">
                  {loading
                    ? <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending Emergency...</>
                    : <><AlertTriangle size={18} /> 🚨 SEND EMERGENCY REQUEST</>
                  }
                </button>

                <p className="text-xs text-gray-400 text-center">
                  The clinic will receive an immediate notification and prepare emergency equipment before your arrival.
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === 'history' && (
        <div className="space-y-3">
          {histLoading ? (
            [...Array(3)].map((_, i) => <div key={i} className="h-24 bg-white rounded-2xl border border-gray-100 animate-pulse" />)
          ) : history.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 py-16 text-center">
              <AlertTriangle className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500">No emergency requests yet</p>
            </div>
          ) : history.map((req) => {
            const sev = severityConfig[req.severity] || severityConfig.high;
            const st = statusConfig[req.status] || statusConfig.pending;
            return (
              <div key={req._id} className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-red-700 text-lg tracking-wider">{req.emergencyNumber}</p>
                    <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-0.5">
                      <Building2 size={13} />{req.clinic?.name}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${st.color}`}>{st.label}</span>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${sev.color}`}>{sev.label}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-2">{req.description}</p>
                <p className="text-xs text-gray-400 flex items-center gap-1">
                  <Clock size={11} /> {format(new Date(req.createdAt), 'MMM dd, yyyy HH:mm')}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default EmergencyPage;

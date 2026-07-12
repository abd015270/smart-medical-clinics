import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { clinicsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Save, Clock } from 'lucide-react';

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

const ClinicSettingsPage = () => {
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', phone: '', email: '', workingHours: [] });

  useEffect(() => {
    clinicsAPI.getAll({ limit: 100 }).then(({ data }) => {
      const c = (data.data || [])[0];
      if (c) {
        setClinic(c);
        setForm({
          name: c.name || '', description: c.description || '',
          phone: c.phone || '', email: c.email || '',
          workingHours: c.workingHours?.length ? c.workingHours : DAYS.map((day) => ({ day, isOpen: true, openTime: '08:00', closeTime: '20:00' })),
        });
      }
    }).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    if (!clinic) return;
    setSaving(true);
    try {
      await clinicsAPI.update(clinic._id, form);
      toast.success('Settings saved');
    } catch (err) { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  const toggleDay = (idx) => {
    const wh = [...form.workingHours];
    wh[idx] = { ...wh[idx], isOpen: !wh[idx].isOpen };
    setForm({ ...form, workingHours: wh });
  };

  const setDayTime = (idx, field, val) => {
    const wh = [...form.workingHours];
    wh[idx] = { ...wh[idx], [field]: val };
    setForm({ ...form, workingHours: wh });
  };

  const inp = "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500";

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>;

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Clinic Settings</h2>
        <p className="text-sm text-gray-500">Manage your clinic information</p>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
        <h3 className="font-bold text-gray-900">Basic Information</h3>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Clinic Name</label>
          <input className={inp} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
          <textarea className={`${inp} resize-none`} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
            <input className={inp} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input type="email" className={inp} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Clock size={16} className="text-primary-600" />Working Hours</h3>
        <div className="space-y-3">
          {form.workingHours.map((wh, idx) => (
            <div key={wh.day} className={`flex items-center gap-3 p-3 rounded-xl ${wh.isOpen ? 'bg-gray-50' : 'bg-gray-100/50'}`}>
              <button onClick={() => toggleDay(idx)}
                className={`w-12 h-6 rounded-full transition-colors flex-shrink-0 ${wh.isOpen ? 'bg-primary-600' : 'bg-gray-300'}`}>
                <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform mx-0.5 ${wh.isOpen ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
              <span className="w-24 text-sm font-medium text-gray-700">{wh.day}</span>
              {wh.isOpen ? (
                <div className="flex items-center gap-2 flex-1">
                  <input type="time" value={wh.openTime} onChange={(e) => setDayTime(idx, 'openTime', e.target.value)}
                    className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 flex-1" />
                  <span className="text-gray-400 text-xs">to</span>
                  <input type="time" value={wh.closeTime} onChange={(e) => setDayTime(idx, 'closeTime', e.target.value)}
                    className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 flex-1" />
                </div>
              ) : (
                <span className="text-sm text-gray-400 italic">Closed</span>
              )}
            </div>
          ))}
        </div>
      </div>
      <button onClick={save} disabled={saving}
        className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white px-6 py-3 rounded-xl text-sm font-bold">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
};
export default ClinicSettingsPage;

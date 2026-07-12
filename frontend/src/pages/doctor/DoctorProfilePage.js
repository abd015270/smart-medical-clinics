import React, { useState, useEffect } from 'react';
import { doctorsAPI, categoriesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Save, Stethoscope } from 'lucide-react';

const DoctorProfilePage = () => {
  const { user } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ bio: '', experience: '', consultationFee: '', appointmentDuration: '' });

  useEffect(() => {
    Promise.all([doctorsAPI.getMyProfile(), categoriesAPI.getAll()])
      .then(([dRes, cRes]) => {
        const d = dRes.data.data;
        setDoctor(d);
        setCategories(cRes.data.data || []);
        setForm({ bio: d?.bio || '', experience: d?.experience || '', consultationFee: d?.consultationFee || '', appointmentDuration: d?.appointmentDuration || 30 });
      }).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await doctorsAPI.updateProfile(form);
      toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>;

  const inp = "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500";

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Doctor Profile</h2>
        <p className="text-sm text-gray-500">Manage your professional profile</p>
      </div>

      {/* Personal Info (read-only) */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="font-bold text-gray-900 mb-4">Personal Information</h3>
        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
          <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center">
            <Stethoscope className="w-7 h-7 text-primary-600" />
          </div>
          <div>
            <p className="font-bold text-gray-900">{user?.firstName} {user?.lastName}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <p className="text-sm text-primary-600 font-medium mt-0.5">{doctor?.specialty?.name}</p>
          </div>
        </div>
      </div>

      {/* Editable Profile */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="font-bold text-gray-900 mb-5">Professional Details</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Bio</label>
            <textarea className={`${inp} resize-none`} rows={4} placeholder="Write about your experience and expertise..."
              value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Experience (years)</label>
              <input type="number" min="0" className={inp} value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Consultation Fee ($)</label>
              <input type="number" min="0" className={inp} value={form.consultationFee}
                onChange={(e) => setForm({ ...form, consultationFee: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Appt Duration (min)</label>
              <input type="number" min="10" max="120" className={inp} value={form.appointmentDuration}
                onChange={(e) => setForm({ ...form, appointmentDuration: e.target.value })} />
            </div>
          </div>
          <button onClick={save} disabled={saving}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white px-6 py-3 rounded-xl text-sm font-bold transition-colors">
            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};
export default DoctorProfilePage;

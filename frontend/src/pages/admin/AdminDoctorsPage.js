import React, { useState, useEffect } from 'react';
import { doctorsAPI, categoriesAPI, clinicsAPI, adminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Stethoscope, Star, Plus, Search, Eye, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDoctorsPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', password: '',
    specialty: '', clinicId: '', bio: '', experience: '', consultationFee: '', appointmentDuration: '30',
  });

  const fetch = async () => {
    setLoading(true);
    try {
      const [dRes, cRes, clRes] = await Promise.all([
        doctorsAPI.getAll(),
        categoriesAPI.getAll(),
        clinicsAPI.getAll({ limit: 100 }),
      ]);
      setDoctors(dRes.data.data || []);
      setCategories(cRes.data.data || []);
      setClinics(clRes.data.data || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const filtered = doctors.filter((d) => {
    const name = `${d.user?.firstName} ${d.user?.lastName}`.toLowerCase();
    return !search || name.includes(search.toLowerCase()) || d.specialty?.name?.toLowerCase().includes(search.toLowerCase());
  });

  const createDoctor = async () => {
    if (!form.firstName || !form.lastName || !form.email || !form.password || !form.specialty) {
      toast.error('Please fill all required fields'); return;
    }
    setSaving(true);
    try {
      await adminAPI.createDoctor({
        ...form,
        experience: Number(form.experience) || 0,
        consultationFee: Number(form.consultationFee) || 0,
        appointmentDuration: Number(form.appointmentDuration) || 30,
      });
      toast.success('Doctor account created');
      setShowModal(false);
      setForm({ firstName: '', lastName: '', email: '', phone: '', password: '', specialty: '', clinicId: '', bio: '', experience: '', consultationFee: '', appointmentDuration: '30' });
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create doctor');
    } finally { setSaving(false); }
  };

  const inp = "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Doctors Management</h2>
          <p className="text-sm text-gray-500">{doctors.length} registered doctors</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors">
          <Plus size={16} /> Add Doctor
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2.5">
          <Search size={16} className="text-gray-400" />
          <input type="text" placeholder="Search doctors by name or specialty..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400" />
          {search && <button onClick={() => setSearch('')}><X size={14} className="text-gray-400" /></button>}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-40 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 py-16 text-center">
          <Stethoscope className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500">No doctors found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doctor) => (
            <div key={doctor._id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-card transition-shadow">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 rounded-2xl bg-primary-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {doctor.user?.avatar ? (
                    <img src={doctor.user.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-primary-700 font-bold text-sm">
                      {doctor.user?.firstName?.[0]}{doctor.user?.lastName?.[0]}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-gray-900 text-sm truncate">
                    Dr. {doctor.user?.firstName} {doctor.user?.lastName}
                  </h3>
                  <p className="text-xs text-primary-600 font-medium mt-0.5">{doctor.specialty?.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{doctor.clinic?.name || 'No clinic'}</p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{doctor.experience} yrs exp.</span>
                <span className="font-semibold text-green-600">${doctor.consultationFee}</span>
                {doctor.rating > 0 && (
                  <span className="flex items-center gap-1">
                    <Star size={11} className="text-yellow-400 fill-current" />{doctor.rating}
                  </span>
                )}
              </div>
              <div className="mt-3 pt-3 border-t border-gray-50">
                <Link to={`/doctors/${doctor._id}`}
                  className="flex items-center justify-center gap-1.5 text-xs text-primary-600 hover:text-primary-700 font-medium">
                  <Eye size={13} /> View Profile
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Doctor Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Add New Doctor</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-xl"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">First Name *</label>
                  <input className={inp} placeholder="First name" value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Last Name *</label>
                  <input className={inp} placeholder="Last name" value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Email *</label>
                <input type="email" className={inp} placeholder="doctor@email.com" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Phone</label>
                <input className={inp} placeholder="+970-599-000000" value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Password *</label>
                <input type="password" className={inp} placeholder="Min. 8 characters" value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={8} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Specialty *</label>
                <select className={inp} value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })}>
                  <option value="">Select specialty</option>
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Assign to Clinic</label>
                <select className={inp} value={form.clinicId}
                  onChange={(e) => setForm({ ...form, clinicId: e.target.value })}>
                  <option value="">Select clinic (optional)</option>
                  {clinics.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Experience (yrs)</label>
                  <input type="number" min="0" className={inp} placeholder="0" value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Fee ($)</label>
                  <input type="number" min="0" className={inp} placeholder="50" value={form.consultationFee}
                    onChange={(e) => setForm({ ...form, consultationFee: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Appt (min)</label>
                  <input type="number" min="10" className={inp} placeholder="30" value={form.appointmentDuration}
                    onChange={(e) => setForm({ ...form, appointmentDuration: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Bio</label>
                <textarea className={`${inp} resize-none`} rows={3} placeholder="Doctor bio..."
                  value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)}
                className="flex-1 border border-gray-200 text-gray-700 py-3 rounded-xl text-sm font-medium hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={createDoctor} disabled={saving}
                className="flex-1 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white py-3 rounded-xl text-sm font-bold">
                {saving ? 'Creating...' : 'Create Doctor'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDoctorsPage;

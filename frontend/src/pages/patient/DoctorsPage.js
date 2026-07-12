import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { doctorsAPI, categoriesAPI } from '../../services/api';
import { Search, Star, User, Clock, DollarSign, X, Stethoscope } from 'lucide-react';

const DoctorsPage = () => {
  const [sp] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [specialty, setSpecialty] = useState(sp.get('specialty') || '');
  const [search, setSearch] = useState('');

  useEffect(() => {
    categoriesAPI.getAll().then(({ data }) => setCategories(data.data || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (specialty) params.specialty = specialty;
    if (sp.get('clinic')) params.clinic = sp.get('clinic');
    doctorsAPI.getAll(params).then(({ data }) => setDoctors(data.data || [])).finally(() => setLoading(false));
  }, [specialty, sp]);

  const filtered = search
    ? doctors.filter((d) => `${d.user?.firstName} ${d.user?.lastName} ${d.specialty?.name}`.toLowerCase().includes(search.toLowerCase()))
    : doctors;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Find a Doctor</h1>
        <p className="text-gray-500 mt-1">Browse our verified specialists</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-48 bg-gray-50 rounded-xl px-3 py-2.5">
          <Search size={16} className="text-gray-400" />
          <input type="text" placeholder="Search doctors..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400" />
        </div>
        <select value={specialty} onChange={(e) => setSpecialty(e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white">
          <option value="">All Specialties</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        {specialty && <button onClick={() => setSpecialty('')} className="flex items-center gap-1 text-sm text-red-600 px-3 hover:bg-red-50 rounded-xl"><X size={14} /> Clear</button>}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <div key={i} className="h-52 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20"><Stethoscope className="w-16 h-16 text-gray-200 mx-auto mb-3" /><p className="text-gray-500">No doctors found</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((doctor) => (
            <div key={doctor._id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-card-hover hover:-translate-y-1 transition-all group">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {doctor.user?.avatar ? <img src={doctor.user.avatar} alt="" className="w-full h-full object-cover" /> : <User className="w-7 h-7 text-primary-500" />}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors truncate">
                    Dr. {doctor.user?.firstName} {doctor.user?.lastName}
                  </h3>
                  <p className="text-sm text-primary-600 font-medium mt-0.5">{doctor.specialty?.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{doctor.clinic?.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                <span className="flex items-center gap-1"><Clock size={12} />{doctor.experience} yrs</span>
                <span className="flex items-center gap-1"><DollarSign size={12} />${doctor.consultationFee}</span>
                {doctor.rating > 0 && <span className="flex items-center gap-1"><Star size={12} className="text-yellow-400 fill-current" />{doctor.rating}</span>}
              </div>
              <div className="flex gap-2">
                <Link to={`/doctors/${doctor._id}`} className="flex-1 text-center text-xs text-primary-600 border border-primary-200 hover:bg-primary-50 py-2 rounded-xl font-medium transition-colors">View Profile</Link>
                <Link to={`/book-appointment/${doctor._id}`} className="flex-1 text-center text-xs text-white bg-primary-600 hover:bg-primary-700 py-2 rounded-xl font-medium transition-colors">Book Now</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default DoctorsPage;

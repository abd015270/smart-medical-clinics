import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { clinicsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Building2, MapPin, Star, Eye, Trash2, Plus, Search, CheckCircle, X } from 'lucide-react';

const AdminClinicsPage = () => {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const limit = 10;

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await clinicsAPI.getAll({ search, page, limit });
      setClinics(data.data || []);
      setTotal(data.pagination?.total || 0);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page, search]);

  const deleteClinic = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await clinicsAPI.delete(id);
      toast.success('Clinic deleted');
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Clinics Management</h2>
          <p className="text-sm text-gray-500">{total} total clinics</p>
        </div>
        <Link to="/clinics" className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors">
          <Eye size={16} /> View Public
        </Link>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-3">
        <div className="flex items-center gap-2 flex-1 bg-gray-50 rounded-xl px-3 py-2.5">
          <Search size={16} className="text-gray-400" />
          <input type="text" placeholder="Search clinics..." value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400" />
          {search && <button onClick={() => setSearch('')}><X size={14} className="text-gray-400" /></button>}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3.5 uppercase tracking-wider">Clinic</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3.5 uppercase tracking-wider">Location</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3.5 uppercase tracking-wider">Doctors</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3.5 uppercase tracking-wider">Rating</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3.5 uppercase tracking-wider">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3.5 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i}>{[...Array(6)].map((_, j) => (
                    <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                  ))}</tr>
                ))
              ) : clinics.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-12 text-center">
                  <Building2 className="w-10 h-10 mx-auto mb-2 text-gray-200" />
                  <p className="text-sm text-gray-400">No clinics found</p>
                </td></tr>
              ) : clinics.map((clinic) => (
                <tr key={clinic._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {clinic.image ? <img src={clinic.image} alt="" className="w-full h-full object-cover" /> : <Building2 size={18} className="text-primary-400" />}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{clinic.name}</p>
                        <p className="text-xs text-gray-400 truncate max-w-48">{clinic.description?.slice(0, 50)}...</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5 text-gray-600 text-sm">
                      <MapPin size={13} className="text-gray-400" />
                      <span>{clinic.location?.city || clinic.location?.address?.slice(0, 25)}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm font-medium text-gray-700">{clinic.doctors?.length || 0}</span>
                  </td>
                  <td className="px-5 py-4">
                    {clinic.rating > 0 ? (
                      <div className="flex items-center gap-1">
                        <Star size={13} className="text-yellow-400 fill-current" />
                        <span className="text-sm font-medium text-gray-700">{clinic.rating}</span>
                        <span className="text-xs text-gray-400">({clinic.reviewCount})</span>
                      </div>
                    ) : <span className="text-xs text-gray-300">No reviews</span>}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-1">
                      <span className={`w-fit text-xs px-2.5 py-1 rounded-full font-medium ${clinic.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {clinic.isActive ? 'Active' : 'Inactive'}
                      </span>
                      {clinic.isVerified && (
                        <span className="text-xs text-blue-500 flex items-center gap-1 w-fit">
                          <CheckCircle size={10} /> Verified
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Link to={`/clinics/${clinic._id}`}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors">
                        <Eye size={15} />
                      </Link>
                      <button onClick={() => deleteClinic(clinic._id, clinic.name)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {total > limit && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">Page {page} of {Math.ceil(total / limit)}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40">Prev</button>
              <button onClick={() => setPage((p) => p + 1)} disabled={page >= Math.ceil(total / limit)}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminClinicsPage;

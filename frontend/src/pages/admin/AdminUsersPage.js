import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Search, Users, UserCheck, UserX, Shield, Stethoscope, Building2, User, Filter, X } from 'lucide-react';
import { format } from 'date-fns';

const roleBadge = {
  admin: { color: 'bg-purple-100 text-purple-700', icon: Shield },
  doctor: { color: 'bg-blue-100 text-blue-700', icon: Stethoscope },
  clinic_manager: { color: 'bg-teal-100 text-teal-700', icon: Building2 },
  patient: { color: 'bg-gray-100 text-gray-700', icon: User },
};

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ search: '', role: '', isActive: '' });
  const limit = 15;

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit, ...filters };
      if (!params.role) delete params.role;
      if (params.isActive === '') delete params.isActive;
      const { data } = await adminAPI.getUsers(params);
      setUsers(data.data || []);
      setTotal(data.pagination?.total || 0);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const toggleStatus = async (userId, currentStatus) => {
    try {
      await adminAPI.toggleUserStatus(userId);
      toast.success(`User ${currentStatus ? 'deactivated' : 'activated'}`);
      fetchUsers();
    } catch { toast.error('Failed to update user status'); }
  };

  const setFilter = (key, val) => { setFilters((p) => ({ ...p, [key]: val })); setPage(1); };
  const clearFilters = () => { setFilters({ search: '', role: '', isActive: '' }); setPage(1); };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">User Management</h2>
          <p className="text-sm text-gray-500 mt-0.5">{total.toLocaleString()} total users</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-48 bg-gray-50 rounded-xl px-3 py-2.5">
          <Search size={16} className="text-gray-400 flex-shrink-0" />
          <input type="text" placeholder="Search by name, email, national ID..."
            value={filters.search} onChange={(e) => setFilter('search', e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400" />
          {filters.search && <button onClick={() => setFilter('search', '')}><X size={14} className="text-gray-400" /></button>}
        </div>
        <select value={filters.role} onChange={(e) => setFilter('role', e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white">
          <option value="">All Roles</option>
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
          <option value="clinic_manager">Clinic Manager</option>
          <option value="admin">Admin</option>
        </select>
        <select value={filters.isActive} onChange={(e) => setFilter('isActive', e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white">
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        {(filters.search || filters.role || filters.isActive) && (
          <button onClick={clearFilters} className="flex items-center gap-1.5 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors">
            <X size={14} /> Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3.5 uppercase tracking-wider">User</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3.5 uppercase tracking-wider">Contact</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3.5 uppercase tracking-wider">Role</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3.5 uppercase tracking-wider">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3.5 uppercase tracking-wider">Joined</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3.5 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-gray-400">
                    <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No users found</p>
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const badge = roleBadge[user.role] || roleBadge.patient;
                  const RoleIcon = badge.icon;
                  return (
                    <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {user.avatar ? (
                              <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-primary-700 font-bold text-sm">{user.firstName?.[0]}{user.lastName?.[0]}</span>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 text-sm">{user.firstName} {user.lastName}</p>
                            <p className="text-xs text-gray-400">{user.nationalId || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-700">{user.email}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{user.phone || '—'}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${badge.color}`}>
                          <RoleIcon size={12} /> {user.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-1">
                          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full w-fit ${user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-green-500' : 'bg-red-500'}`} />
                            {user.isActive ? 'Active' : 'Inactive'}
                          </span>
                          {user.isEmailVerified && (
                            <span className="text-xs text-blue-500 flex items-center gap-1"><UserCheck size={10} /> Verified</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-600">{format(new Date(user.createdAt), 'MMM dd, yyyy')}</p>
                      </td>
                      <td className="px-5 py-4">
                        <button onClick={() => toggleStatus(user._id, user.isActive)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${user.isActive
                            ? 'bg-red-50 text-red-600 hover:bg-red-100'
                            : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                          {user.isActive ? <><UserX size={13} /> Deactivate</> : <><UserCheck size={13} /> Activate</>}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {total > limit && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40">Previous</button>
              <button onClick={() => setPage((p) => p + 1)} disabled={page >= Math.ceil(total / limit)}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsersPage;

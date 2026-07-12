import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { clinicsAPI, categoriesAPI } from '../../services/api';
import { Search, MapPin, Star, Building2, Filter, X, ChevronRight, Clock, AlertTriangle } from 'lucide-react';

const ClinicsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [clinics, setClinics] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    city: '',
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    categoriesAPI.getAll().then(({ data }) => setCategories(data.data || []));
  }, []);

  const fetchClinics = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await clinicsAPI.getAll({ ...filters, page, limit: 9 });
      setClinics(data.data || []);
      setTotal(data.pagination?.total || 0);
    } catch { setClinics([]); }
    finally { setLoading(false); }
  }, [filters, page]);

  useEffect(() => { fetchClinics(); }, [fetchClinics]);

  const handleFilterChange = (key, val) => {
    setFilters((prev) => ({ ...prev, [key]: val }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ search: '', category: '', city: '' });
    setPage(1);
  };

  const activeFilters = Object.values(filters).filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Medical Clinics</h1>
        <p className="text-gray-500 mt-1">Find and book appointments at top-rated clinics near you</p>
      </div>

      {/* Search + Filter Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2 flex-1 bg-gray-50 rounded-xl px-3 py-2.5">
          <Search className="text-gray-400 flex-shrink-0" size={18} />
          <input type="text" placeholder="Search clinics by name or description..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="flex-1 bg-transparent text-sm text-gray-700 outline-none placeholder-gray-400" />
          {filters.search && (
            <button onClick={() => handleFilterChange('search', '')} className="text-gray-400 hover:text-gray-600">
              <X size={16} />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2.5 sm:w-48">
          <MapPin className="text-gray-400 flex-shrink-0" size={18} />
          <input type="text" placeholder="City..."
            value={filters.city}
            onChange={(e) => handleFilterChange('city', e.target.value)}
            className="flex-1 bg-transparent text-sm text-gray-700 outline-none placeholder-gray-400" />
        </div>
        <button onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${showFilters || activeFilters > 0 ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
          <Filter size={16} />
          Filters {activeFilters > 0 && `(${activeFilters})`}
        </button>
        {activeFilters > 0 && (
          <button onClick={clearFilters} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
            <X size={16} /> Clear
          </button>
        )}
      </div>

      {/* Category filters */}
      {showFilters && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6 animate-fade-in">
          <p className="text-sm font-semibold text-gray-700 mb-3">Filter by Specialty</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => handleFilterChange('category', '')}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors ${!filters.category ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              All
            </button>
            {categories.map((cat) => (
              <button key={cat._id} onClick={() => handleFilterChange('category', cat._id)}
                className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors ${filters.category === cat._id ? 'text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                style={filters.category === cat._id ? { backgroundColor: cat.color } : {}}>
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results count */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-500">
          {loading ? 'Searching...' : `${total} clinic${total !== 1 ? 's' : ''} found`}
        </p>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
              <div className="h-44 bg-gray-100" />
              <div className="p-5 space-y-3">
                <div className="h-4 bg-gray-100 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
                <div className="flex gap-2">
                  <div className="h-6 w-16 bg-gray-100 rounded-full" />
                  <div className="h-6 w-16 bg-gray-100 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : clinics.length === 0 ? (
        <div className="text-center py-20">
          <Building2 className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No clinics found</h3>
          <p className="text-gray-400 text-sm">Try adjusting your search or filters</p>
          <button onClick={clearFilters} className="mt-4 text-primary-600 hover:text-primary-700 font-medium text-sm">Clear all filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clinics.map((clinic) => (
            <Link key={clinic._id} to={`/clinics/${clinic._id}`}
              className="bg-white rounded-2xl border border-gray-100 hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200 overflow-hidden group">
              {/* Image */}
              <div className="h-44 bg-gradient-to-br from-primary-50 to-blue-50 relative overflow-hidden">
                {clinic.image ? (
                  <img src={clinic.image} alt={clinic.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Building2 className="w-16 h-16 text-primary-200" />
                  </div>
                )}
                <div className="absolute top-3 left-3 flex gap-1.5">
                  {clinic.isVerified && (
                    <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">Verified</span>
                  )}
                  {clinic.emergencyAvailable && (
                    <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1">
                      <AlertTriangle size={10} /> Emergency
                    </span>
                  )}
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors leading-snug">{clinic.name}</h3>
                  <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0 mt-0.5 group-hover:text-primary-400 transition-colors" />
                </div>

                <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-3">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{clinic.location?.address}</span>
                </div>

                {clinic.description && (
                  <p className="text-gray-500 text-xs leading-relaxed mb-3 line-clamp-2">{clinic.description}</p>
                )}

                {clinic.rating > 0 && (
                  <div className="flex items-center gap-1.5 mb-3">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < Math.round(clinic.rating) ? 'text-yellow-400 fill-current' : 'text-gray-200'}`} />
                      ))}
                    </div>
                    <span className="text-xs text-gray-500">{clinic.rating} ({clinic.reviewCount} reviews)</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {(clinic.categories || []).slice(0, 3).map((cat) => (
                    <span key={cat._id || cat} className="text-xs bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full font-medium">
                      {cat.name || cat}
                    </span>
                  ))}
                  {(clinic.categories || []).length > 3 && (
                    <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">+{clinic.categories.length - 3}</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > 9 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
            className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 transition-colors">
            Previous
          </button>
          <span className="px-4 py-2 text-sm text-gray-500">
            Page {page} of {Math.ceil(total / 9)}
          </span>
          <button onClick={() => setPage((p) => p + 1)} disabled={page >= Math.ceil(total / 9)}
            className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 transition-colors">
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default ClinicsPage;

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { clinicsAPI, emergencyAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import {
  MapPin, Phone, Mail, Clock, Star, Building2, Stethoscope,
  AlertTriangle, ChevronRight, User, CheckCircle, Globe
} from 'lucide-react';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const ClinicDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [emergencyLoading, setEmergencyLoading] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [emergencyDesc, setEmergencyDesc] = useState('');
  const [emergencyResult, setEmergencyResult] = useState(null);
  const today = DAYS[new Date().getDay()];

  useEffect(() => {
    clinicsAPI.getOne(id)
      .then(({ data }) => setClinic(data.data))
      .catch(() => toast.error('Clinic not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleEmergency = async () => {
    if (!user) { navigate('/login'); return; }
    if (!emergencyDesc.trim()) { toast.error('Please describe your emergency'); return; }
    setEmergencyLoading(true);
    try {
      const { data } = await emergencyAPI.create({ clinicId: id, description: emergencyDesc, severity: 'high' });
      setEmergencyResult(data.data);
      toast.success('Emergency request sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send emergency request');
    } finally { setEmergencyLoading(false); }
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-10 animate-pulse">
      <div className="h-64 bg-gray-100 rounded-3xl mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="h-8 bg-gray-100 rounded w-1/2" />
          <div className="h-4 bg-gray-100 rounded w-3/4" />
        </div>
      </div>
    </div>
  );

  if (!clinic) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <Building2 className="w-16 h-16 text-gray-200 mx-auto mb-4" />
      <h2 className="text-xl font-semibold text-gray-700">Clinic not found</h2>
      <Link to="/clinics" className="text-primary-600 mt-2 inline-block">Back to Clinics</Link>
    </div>
  );

  const coords = clinic.location?.coordinates?.coordinates;
  const mapUrl = coords
    ? `https://www.google.com/maps/embed/v1/place?key=${process.env.REACT_APP_GOOGLE_MAPS_KEY}&q=${coords[1]},${coords[0]}`
    : null;

  const todayHours = (clinic.workingHours || []).find((wh) => wh.day === today);
  const isOpenToday = todayHours?.isOpen;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/clinics" className="hover:text-primary-600">Clinics</Link>
        <ChevronRight size={14} />
        <span className="text-gray-900 font-medium">{clinic.name}</span>
      </nav>

      {/* Hero Image */}
      <div className="h-64 sm:h-80 bg-gradient-to-br from-primary-100 to-blue-50 rounded-3xl overflow-hidden mb-8 relative">
        {clinic.image ? (
          <img src={clinic.image} alt={clinic.name} className="w-full h-full object-cover" />
        ) : (
          <div className="flex items-center justify-center h-full">
            <Building2 className="w-24 h-24 text-primary-200" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <div className="absolute bottom-6 left-6 text-white">
          <h1 className="text-3xl font-bold mb-1">{clinic.name}</h1>
          <div className="flex items-center gap-2 text-sm text-white/90">
            <MapPin size={14} />
            <span>{clinic.location?.address}</span>
          </div>
        </div>
        <div className="absolute top-4 right-4 flex gap-2">
          {clinic.isVerified && (
            <span className="bg-green-500 text-white text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1">
              <CheckCircle size={12} /> Verified
            </span>
          )}
          <span className={`text-xs px-3 py-1.5 rounded-full font-medium ${isOpenToday ? 'bg-green-500 text-white' : 'bg-gray-700 text-gray-200'}`}>
            {isOpenToday ? `Open today ${todayHours.openTime}–${todayHours.closeTime}` : 'Closed today'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-8">
          {/* About */}
          {clinic.description && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900 text-lg mb-3">About</h2>
              <p className="text-gray-600 leading-relaxed">{clinic.description}</p>
            </div>
          )}

          {/* Specialties */}
          {clinic.categories?.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900 text-lg mb-4">Specialties</h2>
              <div className="flex flex-wrap gap-2">
                {clinic.categories.map((cat) => (
                  <Link key={cat._id} to={`/doctors?specialty=${cat._id}&clinic=${clinic._id}`}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors hover:opacity-90"
                    style={{ backgroundColor: `${cat.color}15`, color: cat.color }}>
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Doctors */}
          {clinic.doctors?.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900 text-lg mb-5">Our Doctors</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {clinic.doctors.map((doctor) => (
                  <Link key={doctor._id} to={`/doctors/${doctor._id}`}
                    className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all group">
                    <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {doctor.user?.avatar ? (
                        <img src={doctor.user.avatar} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-6 h-6 text-primary-500" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-900 text-sm group-hover:text-primary-700 truncate">
                        Dr. {doctor.user?.firstName} {doctor.user?.lastName}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">{doctor.specialty?.name}</p>
                      {doctor.rating > 0 && (
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="w-3 h-3 text-yellow-400 fill-current" />
                          <span className="text-xs text-gray-500">{doctor.rating}</span>
                        </div>
                      )}
                    </div>
                    <ChevronRight size={16} className="text-gray-300 group-hover:text-primary-400 flex-shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Working Hours */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-bold text-gray-900 text-lg mb-4 flex items-center gap-2">
              <Clock size={18} className="text-primary-600" /> Working Hours
            </h2>
            <div className="space-y-2">
              {DAYS.map((day) => {
                const wh = (clinic.workingHours || []).find((h) => h.day === day);
                const isToday = day === today;
                return (
                  <div key={day} className={`flex items-center justify-between py-2.5 px-3 rounded-xl ${isToday ? 'bg-primary-50 border border-primary-100' : ''}`}>
                    <span className={`text-sm font-medium ${isToday ? 'text-primary-700' : 'text-gray-700'}`}>
                      {isToday ? `${day} (Today)` : day}
                    </span>
                    <span className={`text-sm ${wh?.isOpen ? 'text-green-600 font-medium' : 'text-gray-400'}`}>
                      {wh?.isOpen ? `${wh.openTime} – ${wh.closeTime}` : 'Closed'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Map */}
          {coords && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900 text-lg mb-4 flex items-center gap-2">
                <MapPin size={18} className="text-primary-600" /> Location
              </h2>
              {process.env.REACT_APP_GOOGLE_MAPS_KEY ? (
                <iframe
                  title="Clinic Location"
                  width="100%" height="300"
                  className="rounded-xl border-0"
                  src={mapUrl}
                  allowFullScreen />
              ) : (
                <div className="h-48 bg-gray-100 rounded-xl flex items-center justify-center">
                  <div className="text-center text-gray-400">
                    <MapPin size={32} className="mx-auto mb-2" />
                    <p className="text-sm">Coordinates: {coords[1]}, {coords[0]}</p>
                    <a href={`https://www.google.com/maps?q=${coords[1]},${coords[0]}`} target="_blank" rel="noreferrer"
                      className="text-primary-600 text-sm mt-2 inline-block hover:underline">
                      Open in Google Maps →
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Contact Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-bold text-gray-900 mb-4">Contact Information</h3>
            <div className="space-y-3">
              {clinic.phone && (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Phone size={16} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Phone</p>
                    <a href={`tel:${clinic.phone}`} className="text-sm font-medium text-gray-800 hover:text-primary-600">{clinic.phone}</a>
                  </div>
                </div>
              )}
              {clinic.email && (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail size={16} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Email</p>
                    <a href={`mailto:${clinic.email}`} className="text-sm font-medium text-gray-800 hover:text-primary-600 truncate block">{clinic.email}</a>
                  </div>
                </div>
              )}
              {clinic.location?.address && (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-purple-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin size={16} className="text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Address</p>
                    <p className="text-sm font-medium text-gray-800">{clinic.location.address}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Book Appointment */}
          <div className="bg-gradient-to-br from-primary-600 to-blue-600 rounded-2xl p-5 text-white">
            <Stethoscope className="w-8 h-8 mb-3 opacity-80" />
            <h3 className="font-bold text-lg mb-2">Book an Appointment</h3>
            <p className="text-blue-100 text-sm mb-4">Choose from our available doctors and find a suitable time slot.</p>
            <Link to={`/doctors?clinic=${clinic._id}`}
              className="block w-full text-center bg-white text-primary-700 hover:bg-blue-50 py-2.5 rounded-xl font-semibold text-sm transition-colors">
              View Doctors & Book
            </Link>
          </div>

          {/* Emergency */}
          {clinic.emergencyAvailable && (
            <div className="bg-red-50 border-2 border-red-100 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="text-red-600" size={20} />
                <h3 className="font-bold text-red-800">Emergency Service</h3>
              </div>
              <p className="text-red-700 text-sm mb-4">
                This clinic provides emergency services. Click below to send an emergency request.
              </p>
              <button onClick={() => { if (!user) { navigate('/login'); return; } setShowEmergencyModal(true); }}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 animate-pulse">
                <AlertTriangle size={16} /> Request Emergency
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Emergency Modal */}
      {showEmergencyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-slide-up">
            {emergencyResult ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Emergency Sent!</h2>
                <p className="text-gray-500 mb-4">The clinic has been notified and is preparing for your arrival.</p>
                <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-5 mb-6">
                  <p className="text-xs text-red-600 mb-1 font-medium">Your Emergency Number</p>
                  <p className="text-3xl font-black text-red-700">{emergencyResult.emergencyNumber}</p>
                  <p className="text-xs text-red-500 mt-2">Show this number at the clinic entrance</p>
                </div>
                <button onClick={() => { setShowEmergencyModal(false); setEmergencyResult(null); setEmergencyDesc(''); }}
                  className="w-full bg-primary-600 text-white py-3 rounded-xl font-semibold">
                  Close
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center">
                    <AlertTriangle className="text-red-600" size={22} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Emergency Request</h2>
                    <p className="text-sm text-gray-500">{clinic.name}</p>
                  </div>
                </div>
                <div className="mb-5">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Describe your emergency *</label>
                  <textarea value={emergencyDesc} onChange={(e) => setEmergencyDesc(e.target.value)}
                    rows={4} placeholder="Briefly describe your symptoms or emergency situation..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setShowEmergencyModal(false)}
                    className="flex-1 border border-gray-200 text-gray-700 py-3 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors">
                    Cancel
                  </button>
                  <button onClick={handleEmergency} disabled={emergencyLoading || !emergencyDesc.trim()}
                    className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white py-3 rounded-xl font-bold text-sm transition-colors">
                    {emergencyLoading ? 'Sending...' : '🚨 Send Emergency'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClinicDetailPage;

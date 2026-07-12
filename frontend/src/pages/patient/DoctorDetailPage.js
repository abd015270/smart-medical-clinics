import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doctorsAPI, reviewsAPI } from '../../services/api';
import { User, Star, Clock, DollarSign, Calendar, MapPin, ChevronRight, Award } from 'lucide-react';
import { format } from 'date-fns';

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

const DoctorDetailPage = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([doctorsAPI.getOne(id), reviewsAPI.getForDoctor(id)])
      .then(([dRes, rRes]) => { setDoctor(dRes.data.data); setReviews(rRes.data.data || []); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>;
  if (!doctor) return <div className="text-center py-20"><p className="text-gray-500">Doctor not found.</p></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/doctors" className="hover:text-primary-600">Doctors</Link>
        <ChevronRight size={14} />
        <span className="text-gray-900">Dr. {doctor.user?.firstName} {doctor.user?.lastName}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Profile Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-start gap-5">
              <div className="w-20 h-20 rounded-2xl bg-primary-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                {doctor.user?.avatar ? <img src={doctor.user.avatar} alt="" className="w-full h-full object-cover" /> : <User className="w-10 h-10 text-primary-500" />}
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900">Dr. {doctor.user?.firstName} {doctor.user?.lastName}</h1>
                <p className="text-primary-600 font-semibold mt-1">{doctor.specialty?.name}</p>
                {doctor.clinic && <p className="text-gray-500 text-sm mt-1 flex items-center gap-1.5"><MapPin size={13} />{doctor.clinic.name}</p>}
                <div className="flex items-center gap-4 mt-3 text-sm">
                  <span className="flex items-center gap-1.5 text-gray-600"><Award size={14} className="text-primary-500" />{doctor.experience} years</span>
                  <span className="flex items-center gap-1.5 text-gray-600"><DollarSign size={14} className="text-green-500" />${doctor.consultationFee}</span>
                  <span className="flex items-center gap-1.5 text-gray-600"><Clock size={14} className="text-blue-500" />{doctor.appointmentDuration} min</span>
                  {doctor.rating > 0 && <span className="flex items-center gap-1.5 text-gray-600"><Star size={14} className="text-yellow-400 fill-current" />{doctor.rating} ({doctor.reviewCount})</span>}
                </div>
              </div>
            </div>
            {doctor.bio && <div className="mt-5 pt-5 border-t border-gray-100"><p className="text-gray-600 text-sm leading-relaxed">{doctor.bio}</p></div>}
          </div>

          {/* Working Hours */}
          {doctor.workingHours?.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Clock size={16} className="text-primary-600" />Working Hours</h2>
              <div className="space-y-2">
                {DAYS.map((day) => {
                  const wh = doctor.workingHours.find((h) => h.day === day);
                  return (
                    <div key={day} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
                      <span className="text-sm text-gray-700">{day}</span>
                      <span className={`text-sm ${wh?.isWorking ? 'text-green-600 font-medium' : 'text-gray-400'}`}>
                        {wh?.isWorking ? `${wh.startTime} – ${wh.endTime}` : 'Off'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Reviews */}
          {reviews.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Star size={16} className="text-yellow-400 fill-current" />Patient Reviews</h2>
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r._id} className="p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-gray-900 text-sm">{r.patient?.firstName} {r.patient?.lastName}</span>
                      <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} size={12} className={i < r.rating ? 'text-yellow-400 fill-current' : 'text-gray-200'} />)}</div>
                      <span className="text-xs text-gray-400 ml-auto">{format(new Date(r.createdAt), 'MMM yyyy')}</span>
                    </div>
                    {r.comment && <p className="text-sm text-gray-600">{r.comment}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-primary-600 to-blue-600 rounded-2xl p-6 text-white sticky top-20">
            <h3 className="font-bold text-lg mb-2">Book Appointment</h3>
            <p className="text-blue-100 text-sm mb-4">Choose a convenient date and time</p>
            <div className="bg-white/20 rounded-xl p-3 mb-4 space-y-1.5">
              <div className="flex justify-between text-sm"><span className="text-blue-100">Duration</span><span className="font-medium">{doctor.appointmentDuration} min</span></div>
              <div className="flex justify-between text-sm"><span className="text-blue-100">Fee</span><span className="font-medium">${doctor.consultationFee}</span></div>
            </div>
            <Link to={`/book-appointment/${doctor._id}`}
              className="block w-full text-center bg-white text-primary-700 hover:bg-blue-50 py-3 rounded-xl font-bold text-sm transition-colors">
              Book Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
export default DoctorDetailPage;

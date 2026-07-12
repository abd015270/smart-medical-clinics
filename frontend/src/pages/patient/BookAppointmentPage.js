import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doctorsAPI, appointmentsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Calendar, Clock, User, ChevronRight, ChevronLeft, Stethoscope, AlertCircle } from 'lucide-react';
import { format, addDays, isSameDay } from 'date-fns';

const BookAppointmentPage = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [symptoms, setSymptoms] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1: select date/time, 2: details, 3: confirmation

  // Generate next 14 days
  const today = new Date();
  const dateRange = [...Array(14)].map((_, i) => addDays(today, i + 1));

  useEffect(() => {
    doctorsAPI.getOne(doctorId)
      .then(({ data }) => setDoctor(data.data))
      .catch(() => toast.error('Doctor not found'))
      .finally(() => setLoading(false));
  }, [doctorId]);

  useEffect(() => {
    if (!selectedDate) return;
    setSlotsLoading(true);
    doctorsAPI.getAvailableSlots(doctorId, format(selectedDate, 'yyyy-MM-dd'))
      .then(({ data }) => setSlots(data.data || []))
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false));
  }, [selectedDate, doctorId]);

  const handleBook = async () => {
    if (!selectedDate || !selectedSlot) { toast.error('Please select a date and time'); return; }
    setSubmitting(true);
    try {
      const { data } = await appointmentsAPI.book({
        doctorId,
        clinicId: doctor.clinic?._id,
        date: format(selectedDate, 'yyyy-MM-dd'),
        timeSlot: selectedSlot,
        symptoms,
      });
      toast.success(`Appointment booked! Number: ${data.data.appointmentNumber}`);
      navigate(`/my-appointments`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setSubmitting(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
    </div>
  );

  if (!doctor) return (
    <div className="text-center py-20">
      <p className="text-gray-500">Doctor not found.</p>
      <Link to="/doctors" className="text-primary-600 mt-2 inline-block">Back to Doctors</Link>
    </div>
  );

  const availableSlots = slots.filter((s) => s.isAvailable);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500">
        <Link to="/clinics" className="hover:text-primary-600">Clinics</Link>
        <ChevronRight size={14} />
        <Link to="/doctors" className="hover:text-primary-600">Doctors</Link>
        <ChevronRight size={14} />
        <span className="text-gray-900">Book Appointment</span>
      </nav>

      {/* Doctor Card */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-primary-100 flex items-center justify-center overflow-hidden flex-shrink-0">
          {doctor.user?.avatar ? (
            <img src={doctor.user.avatar} alt="" className="w-full h-full object-cover" />
          ) : (
            <User className="w-8 h-8 text-primary-500" />
          )}
        </div>
        <div>
          <h2 className="font-bold text-gray-900 text-lg">Dr. {doctor.user?.firstName} {doctor.user?.lastName}</h2>
          <p className="text-primary-600 text-sm font-medium">{doctor.specialty?.name}</p>
          <p className="text-gray-500 text-xs mt-0.5">{doctor.clinic?.name} • {doctor.experience} years experience</p>
          {doctor.consultationFee > 0 && (
            <p className="text-green-600 text-sm font-semibold mt-1">Fee: ${doctor.consultationFee}</p>
          )}
        </div>
      </div>

      {/* Step 1: Date & Time */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="font-bold text-gray-900 mb-5 flex items-center gap-2">
          <Calendar size={18} className="text-primary-600" /> Select Date
        </h3>

        {/* Date Picker */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {dateRange.map((date) => {
            const isSelected = selectedDate && isSameDay(date, selectedDate);
            const dayName = format(date, 'EEE');
            const dayNum = format(date, 'd');
            const month = format(date, 'MMM');
            return (
              <button key={date.toISOString()}
                onClick={() => { setSelectedDate(date); setSelectedSlot(null); }}
                className={`flex flex-col items-center px-4 py-3 rounded-2xl flex-shrink-0 min-w-[64px] transition-all
                  ${isSelected ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' : 'bg-gray-50 text-gray-700 hover:bg-primary-50'}`}>
                <span className="text-xs font-medium opacity-70">{dayName}</span>
                <span className="text-lg font-bold leading-tight">{dayNum}</span>
                <span className="text-xs opacity-70">{month}</span>
              </button>
            );
          })}
        </div>

        {/* Time Slots */}
        {selectedDate && (
          <div className="mt-6">
            <h4 className="font-semibold text-gray-700 text-sm mb-3 flex items-center gap-2">
              <Clock size={15} className="text-primary-600" />
              Available Times for {format(selectedDate, 'EEEE, MMMM d')}
            </h4>

            {slotsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin w-6 h-6 border-4 border-primary-600 border-t-transparent rounded-full" />
              </div>
            ) : availableSlots.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-xl">
                <AlertCircle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">No available slots on this day</p>
                <p className="text-gray-400 text-xs mt-1">Please select another date</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slots.map((slot) => {
                  const isSelected = selectedSlot?.startTime === slot.startTime;
                  return (
                    <button key={slot.startTime}
                      onClick={() => slot.isAvailable && setSelectedSlot(slot)}
                      disabled={!slot.isAvailable}
                      className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                        ${isSelected ? 'bg-primary-600 text-white shadow-md' : slot.isAvailable
                          ? 'bg-gray-50 text-gray-700 hover:bg-primary-50 hover:text-primary-700'
                          : 'bg-gray-100 text-gray-300 cursor-not-allowed line-through'}`}>
                      {slot.startTime}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Step 2: Symptoms */}
      {selectedSlot && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 animate-slide-up">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Stethoscope size={18} className="text-primary-600" /> Additional Information (Optional)
          </h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Describe your symptoms or reason for visit</label>
            <textarea value={symptoms} onChange={(e) => setSymptoms(e.target.value)} rows={3}
              placeholder="e.g., Chest pain, headache, routine checkup..."
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none" />
          </div>
        </div>
      )}

      {/* Summary & Confirm */}
      {selectedDate && selectedSlot && (
        <div className="bg-gradient-to-br from-primary-50 to-blue-50 rounded-2xl border border-primary-100 p-6 animate-slide-up">
          <h3 className="font-bold text-gray-900 mb-4">Appointment Summary</h3>
          <div className="space-y-2.5 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Doctor</span>
              <span className="text-sm font-semibold text-gray-900">Dr. {doctor.user?.firstName} {doctor.user?.lastName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Specialty</span>
              <span className="text-sm font-medium text-gray-700">{doctor.specialty?.name}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Clinic</span>
              <span className="text-sm font-medium text-gray-700">{doctor.clinic?.name}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Date</span>
              <span className="text-sm font-semibold text-primary-700">{format(selectedDate, 'EEEE, MMMM d, yyyy')}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Time</span>
              <span className="text-sm font-semibold text-primary-700">{selectedSlot.startTime} – {selectedSlot.endTime}</span>
            </div>
            {doctor.consultationFee > 0 && (
              <div className="flex items-center justify-between pt-2 border-t border-primary-100">
                <span className="text-sm font-semibold text-gray-700">Consultation Fee</span>
                <span className="text-base font-bold text-green-600">${doctor.consultationFee}</span>
              </div>
            )}
          </div>

          <button onClick={handleBook} disabled={submitting}
            className="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white py-3.5 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2">
            {submitting ? (
              <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Booking...</>
            ) : (
              <><Calendar size={16} /> Confirm Appointment</>
            )}
          </button>
          <p className="text-xs text-gray-400 text-center mt-3">
            You'll receive a confirmation email with your appointment number
          </p>
        </div>
      )}
    </div>
  );
};

export default BookAppointmentPage;

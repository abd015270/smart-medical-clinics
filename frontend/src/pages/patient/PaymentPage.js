import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { paymentsAPI, appointmentsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { CreditCard, Lock, CheckCircle, Calendar, Clock, User } from 'lucide-react';
import { format } from 'date-fns';

const PaymentPage = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '', name: '' });

  useEffect(() => {
    appointmentsAPI.getOne(appointmentId)
      .then(({ data }) => setAppointment(data.data))
      .catch(() => toast.error('Appointment not found'))
      .finally(() => setLoading(false));
  }, [appointmentId]);

  const handlePay = async (e) => {
    e.preventDefault();
    if (!card.number || !card.expiry || !card.cvc || !card.name) {
      toast.error('Please fill in all card details'); return;
    }
    setPaying(true);
    try {
      // Create payment intent
      const { data: intentData } = await paymentsAPI.createIntent(appointmentId);
      // Simulate successful payment (in production, use Stripe.js)
      const { data: confirmData } = await paymentsAPI.confirm({
        paymentIntentId: intentData.clientSecret?.split('_secret_')[0] || 'pi_demo',
        appointmentId,
      });
      setPaid(true);
      toast.success('Payment successful!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally { setPaying(false); }
  };

  const formatCard = (v) => v.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim().slice(0,19);
  const formatExpiry = (v) => v.replace(/\D/g,'').replace(/(\d{2})(\d)/,'$1/$2').slice(0,5);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>;
  if (!appointment) return <div className="text-center py-20"><p className="text-gray-500">Appointment not found</p></div>;

  if (paid) return (
    <div className="max-w-md mx-auto py-10 text-center">
      <div className="bg-white rounded-3xl border border-gray-100 p-10">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h2>
        <p className="text-gray-500 mb-6">Your appointment has been confirmed and paid.</p>
        <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left space-y-2">
          <div className="flex justify-between text-sm"><span className="text-gray-500">Amount Paid</span><span className="font-bold text-gray-900">${appointment.paymentAmount}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">Appointment</span><span className="font-medium">{appointment.appointmentNumber}</span></div>
        </div>
        <button onClick={() => navigate('/my-appointments')}
          className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-xl font-bold">
          View Appointments
        </button>
      </div>
    </div>
  );

  const inp = "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500";

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Online Payment</h2>
        <p className="text-sm text-gray-500">Complete your appointment payment securely</p>
      </div>

      {/* Appointment Summary */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <h3 className="font-bold text-gray-900 mb-4">Order Summary</h3>
        <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded-xl">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Calendar size={18} className="text-primary-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">
              Dr. {appointment.doctor?.user?.firstName} {appointment.doctor?.user?.lastName}
            </p>
            <p className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
              <Calendar size={11} /> {format(new Date(appointment.date), 'MMM dd, yyyy')}
              <Clock size={11} /> {appointment.timeSlot?.startTime}
            </p>
          </div>
          <span className="ml-auto text-sm font-mono text-gray-400">{appointment.appointmentNumber}</span>
        </div>
        <div className="flex justify-between items-center pt-3 border-t border-gray-100">
          <span className="font-semibold text-gray-700">Total</span>
          <span className="text-2xl font-black text-primary-600">${appointment.paymentAmount}</span>
        </div>
      </div>

      {/* Payment Form */}
      <form onSubmit={handlePay} className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center gap-2 mb-5">
          <Lock size={16} className="text-green-600" />
          <span className="text-sm font-semibold text-gray-700">Secure Payment</span>
          <div className="ml-auto flex gap-2">
            {['VISA', 'MC', 'AMEX'].map((b) => (
              <span key={b} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded font-bold">{b}</span>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Cardholder Name</label>
            <input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })}
              className={inp} placeholder="John Doe" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Card Number</label>
            <div className="relative">
              <input value={card.number} onChange={(e) => setCard({ ...card, number: formatCard(e.target.value) })}
                className={`${inp} pl-11`} placeholder="1234 5678 9012 3456" maxLength={19} />
              <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Expiry Date</label>
              <input value={card.expiry} onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                className={inp} placeholder="MM/YY" maxLength={5} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">CVC</label>
              <input value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/,'').slice(0,4) })}
                className={inp} placeholder="123" maxLength={4} />
            </div>
          </div>
        </div>

        <button type="submit" disabled={paying}
          className="w-full mt-5 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white py-4 rounded-xl font-black text-base transition-colors flex items-center justify-center gap-2">
          {paying
            ? <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</>
            : <><Lock size={16} /> Pay ${appointment.paymentAmount} Securely</>
          }
        </button>

        <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
          <Lock size={11} /> Payments are encrypted and secured by Stripe
        </p>
      </form>
    </div>
  );
};
export default PaymentPage;

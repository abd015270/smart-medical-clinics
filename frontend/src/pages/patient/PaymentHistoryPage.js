import React, { useState, useEffect } from 'react';
import { paymentsAPI } from '../../services/api';
import { CreditCard, Calendar, Building2, Download, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

const PaymentHistoryPage = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    paymentsAPI.getMy().then(({ data }) => setPayments(data.data || [])).finally(() => setLoading(false));
  }, []);

  const total = payments.filter(p => p.status === 'succeeded').reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Payment History</h2>
        <p className="text-sm text-gray-500">{payments.length} transactions</p>
      </div>

      {payments.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-5 text-white">
            <p className="text-green-100 text-sm">Total Spent</p>
            <p className="text-3xl font-black mt-1">${total.toFixed(2)}</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <p className="text-gray-500 text-sm">Transactions</p>
            <p className="text-3xl font-black mt-1 text-gray-900">{payments.length}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">
            {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : payments.length === 0 ? (
          <div className="py-16 text-center">
            <CreditCard className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500">No payment history yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {payments.map((p) => (
              <div key={p._id} className="px-5 py-4 flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${p.status === 'succeeded' ? 'bg-green-100' : 'bg-red-100'}`}>
                  {p.status === 'succeeded' ? <CheckCircle size={18} className="text-green-600" /> : <XCircle size={18} className="text-red-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">{p.description || 'Appointment Payment'}</p>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><Calendar size={11} />{format(new Date(p.createdAt), 'MMM dd, yyyy')}</span>
                    <span className="font-mono">{p.invoiceNumber}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold text-sm ${p.status === 'succeeded' ? 'text-gray-900' : 'text-red-500'}`}>${p.amount}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block ${p.status === 'succeeded' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default PaymentHistoryPage;

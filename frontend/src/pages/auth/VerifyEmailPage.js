import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { CheckCircle, XCircle, Loader } from 'lucide-react';

const VerifyEmailPage = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    authAPI.verifyEmail(token)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl p-10 text-center max-w-md w-full">
        {status === 'loading' && (<><Loader className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" /><p className="text-gray-600">Verifying your email...</p></>)}
        {status === 'success' && (<><CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" /><h2 className="text-2xl font-bold text-gray-900 mb-2">Email Verified!</h2><p className="text-gray-500 mb-6">Your account is now active.</p><Link to="/login" className="bg-primary-600 text-white px-6 py-3 rounded-xl font-medium">Sign In</Link></>)}
        {status === 'error' && (<><XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" /><h2 className="text-2xl font-bold text-gray-900 mb-2">Verification Failed</h2><p className="text-gray-500 mb-6">The link is invalid or expired.</p><Link to="/login" className="bg-primary-600 text-white px-6 py-3 rounded-xl font-medium">Back to Login</Link></>)}
      </div>
    </div>
  );
};
export default VerifyEmailPage;

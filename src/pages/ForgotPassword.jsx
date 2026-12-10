import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowRight, ArrowLeft, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';
import EmailTypoNotice from '../components/EmailTypoNotice';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [deliveryError, setDeliveryError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email.');
      return;
    }

    setLoading(true);
    setDeliveryError('');
    try {
      const normalizedEmail = email.trim();
      const res = await authService.forgotPassword(normalizedEmail);
      if (res.success) {
        if (res.emailDelivered === false && !res.devOtp) {
          const failureMsg =
            res.message || 'We could not send the reset code right now. Please try again shortly.';
          toast.error(failureMsg);
          setDeliveryError(failureMsg);
          return;
        }

        sessionStorage.setItem('pendingResetEmail', normalizedEmail);
        toast.success(res.message);
        navigate('/reset-password', {
          state: {
            email: normalizedEmail,
            devOtp: res.devOtp,
            emailDelivered: res.emailDelivered
          }
        });
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || (err.response
        ? `The password reset service returned an error (HTTP ${err.response.status}). Please try again later.`
        : err.request
          ? 'Could not reach the password reset service. Check your connection and try again.'
          : 'Failed to request password reset code.');
      toast.error(errMsg);
      setDeliveryError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page min-h-screen py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="auth-card max-w-md w-full bg-white rounded-2xl p-8 border border-slate-200 space-y-6 text-center">
        
        <div className="w-16 h-16 rounded-xl bg-red-50 border border-red-200 text-brand-red flex items-center justify-center mx-auto shadow-xs">
          <KeyRound className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Forgot Password
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Enter your email to receive a 6-digit password reset code.
          </p>
        </div>

        {deliveryError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl p-3 text-xs text-left">
            <p className="font-semibold">{deliveryError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label htmlFor="forgot-password-email" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Registered Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                id="forgot-password-email"
                required
                autoComplete="email"
                placeholder="e.g. rahul@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (deliveryError) setDeliveryError('');
                }}
                className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
              />
            </div>
            <EmailTypoNotice
              email={email}
              onApply={(corrected) => {
                setEmail(corrected);
                if (deliveryError) setDeliveryError('');
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 shadow-xs flex items-center justify-center gap-2 disabled:opacity-50 transition-all mt-4"
          >
            <span>{loading ? 'Sending Code...' : 'Send Reset Code'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-brand-red transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Login</span>
          </Link>
        </div>

      </div>
    </div>
  );
}

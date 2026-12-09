import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, KeyRound, Sparkles, RefreshCw } from 'lucide-react';
import PasswordInput from '../components/PasswordInput';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();

  const initialEmail =
    location.state?.email || sessionStorage.getItem('pendingResetEmail') || '';

  const [email, setEmail] = useState(initialEmail);
  const [devOtp, setDevOtp] = useState(location.state?.devOtp || '');
  const [emailDelivered, setEmailDelivered] = useState(location.state?.emailDelivered);
  const [otp, setOtp] = useState(location.state?.devOtp || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(initialEmail ? 60 : 0);

  useEffect(() => {
    if (timer <= 0) return undefined;
    const interval = setInterval(() => setTimer((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error('Please enter your registered email address.');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.resetPassword(email.trim(), otp.trim(), newPassword);
      if (res.success) {
        sessionStorage.removeItem('pendingResetEmail');
        toast.success(res.message);
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    if (!email.trim()) {
      toast.error('Please enter your registered email address first.');
      return;
    }

    setResending(true);
    try {
      const normalizedEmail = email.trim();
      sessionStorage.setItem('pendingResetEmail', normalizedEmail);
      const res = await authService.resendOtp(normalizedEmail, 'RESET_PASSWORD');
      if (res.success) {
        if (res.emailDelivered === false && !res.devOtp) {
          toast.error(res.message || 'Could not send password reset email right now.');
          setEmailDelivered(false);
          setDevOtp('');
          setOtp('');
          setTimer(0);
          return;
        }
        toast.success(res.message);
        setEmailDelivered(res.emailDelivered);
        setDevOtp(res.devOtp || '');
        setOtp(res.devOtp || '');
        setTimer(60);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend reset code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 flex items-center justify-center bg-slate-50">
      <div className="max-w-md w-full bg-white rounded-2xl p-8 sm:p-10 border border-slate-200 shadow-xl shadow-slate-100 space-y-6 text-center">
        
        <div className="w-16 h-16 rounded-2xl bg-red-50 text-brand-red flex items-center justify-center mx-auto shadow-sm border border-red-100">
          <KeyRound className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Set New Password
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {emailDelivered === false && !devOtp
              ? 'We could not send a reset code to'
              : 'Enter the 6-digit OTP code sent to'}
          </p>
          {email && (
            <p className="text-sm font-semibold text-brand-red mt-0.5">
              {email}
            </p>
          )}
        </div>

        {emailDelivered === true && !devOtp && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-3 text-xs text-left">
            <p className="font-semibold">
              The email provider accepted your reset code. Check your Inbox and Spam or Promotions folder, or use Resend Code below if needed.
            </p>
          </div>
        )}

        {emailDelivered === false && !devOtp && (
          <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl p-3 text-xs text-left">
            <p className="font-semibold">
              The email service could not accept the reset code. Try Resend Code below or request a new code after the service is configured.
            </p>
            <Link to="/forgot-password" className="inline-block mt-2 font-bold underline">
              Request another code
            </Link>
          </div>
        )}

        {/* Local development fallback assistant */}
        {devOtp && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3.5 text-xs text-left shadow-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold flex items-center gap-1.5 text-amber-800">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Local Testing Mode</span>
              </span>
              <button
                type="button"
                onClick={() => setOtp(devOtp)}
                className="px-2.5 py-1 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold text-[11px] transition-colors"
              >
                Auto-fill {devOtp}
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-amber-700 leading-relaxed">
              Your server terminal logged OTP <strong className="font-mono text-amber-900">{devOtp}</strong>. To send live emails, configure a Resend API key and verified sender in <code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-[10px]">backend/.env</code>.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {!initialEmail && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-2 focus:ring-brand-red/20 outline-none transition-colors"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                6-Digit Reset Code
              </label>
              <button
                type="button"
                disabled={timer > 0 || resending}
                onClick={handleResend}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-red hover:text-[#a62422] disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
              >
                <RefreshCw className={`w-3 h-3 ${resending ? 'animate-spin' : ''}`} />
                <span>
                  {resending ? 'Sending...' : timer > 0 ? `Resend in ${timer}s` : 'Resend Code'}
                </span>
              </button>
            </div>
            <input
              type="text"
              required
              maxLength={6}
              placeholder="••••••"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-center text-xl font-bold tracking-widest focus:border-brand-red focus:ring-2 focus:ring-brand-red/20 outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              New Password
            </label>
            <PasswordInput
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full pl-11 pr-11 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-2 focus:ring-brand-red/20 outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Confirm New Password
            </label>
            <PasswordInput
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full pl-11 pr-11 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-2 focus:ring-brand-red/20 outline-none transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-brand-red hover:bg-[#a62422] text-white text-sm font-semibold shadow-md shadow-brand-red/20 flex items-center justify-center gap-2 disabled:opacity-50 transition-all mt-4"
          >
            <span>{loading ? 'Updating Password...' : 'Reset Password'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-red transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Login</span>
          </Link>
        </div>

      </div>
    </div>
  );
}

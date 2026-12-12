import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, ArrowRight, ArrowLeft, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';
import EmailTypoNotice from './EmailTypoNotice';
import PasswordInput from './PasswordInput';
import OtpDeliveryStatusCard from './OtpDeliveryStatusCard';
import AuthWaveShell, { AUTH_UNDERLINE_INPUT } from './AuthWaveShell';

/**
 * Shared Forgot Password and Reset Password card.
 * Keeps Registered Email Address visible underneath the OTP status / devOtp card
 * and unlocks the OTP + New Password fields inline after sending a reset code.
 */
export default function PasswordResetFlow({ initialMode = 'forgot' }) {
  const location = useLocation();
  const navigate = useNavigate();

  const initialEmail =
    location.state?.email || sessionStorage.getItem('pendingResetEmail') || '';

  const [email, setEmail] = useState(initialEmail);
  const [requestedEmail, setRequestedEmail] = useState(
    initialMode === 'reset' && initialEmail ? initialEmail.trim().toLowerCase() : ''
  );
  const [codeRequested, setCodeRequested] = useState(initialMode === 'reset');
  const [devOtp, setDevOtp] = useState(location.state?.devOtp || '');
  const [emailDelivered, setEmailDelivered] = useState(location.state?.emailDelivered);
  const [deliveryError, setDeliveryError] = useState('');
  const [otp, setOtp] = useState(location.state?.devOtp || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(initialMode === 'reset' && initialEmail ? 60 : 0);

  useEffect(() => {
    if (timer <= 0) return undefined;
    const interval = setInterval(() => setTimer((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const isResetStage = initialMode === 'reset' || codeRequested;

  const handleEmailChange = (nextEmail) => {
    setEmail(nextEmail);
    if (deliveryError) setDeliveryError('');
    if (
      initialMode === 'forgot' &&
      codeRequested &&
      requestedEmail &&
      nextEmail.trim().toLowerCase() !== requestedEmail
    ) {
      setCodeRequested(false);
      setDevOtp('');
      setEmailDelivered(undefined);
      setOtp('');
      setTimer(0);
    }
  };

  const applyOtpResponse = (normalizedEmail, res) => {
    if (res.emailDelivered === false && !res.devOtp) {
      const failureMsg =
        res.message || 'We could not send the reset code right now. Please try again shortly.';
      toast.error(failureMsg);
      setDeliveryError(failureMsg);
      setEmailDelivered(false);
      setDevOtp('');
      setOtp('');
      setTimer(0);
      return false;
    }

    sessionStorage.setItem('pendingResetEmail', normalizedEmail);
    setRequestedEmail(normalizedEmail.toLowerCase());
    setDeliveryError('');
    setEmailDelivered(res.emailDelivered);
    setDevOtp(res.devOtp || '');
    if (res.devOtp) {
      setOtp(res.devOtp);
    }
    setCodeRequested(true);
    setTimer(60);
    toast.success(res.message);
    return true;
  };

  const handleRequestCode = async (e) => {
    e.preventDefault();
    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      toast.error('Please enter your registered email address.');
      return;
    }

    setLoading(true);
    setDeliveryError('');
    try {
      const res = await authService.forgotPassword(normalizedEmail);
      if (res.success) {
        applyOtpResponse(normalizedEmail, res);
      }
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        (err.response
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

  const handleResend = async () => {
    if (timer > 0) return;
    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      toast.error('Please enter your registered email address first.');
      return;
    }

    setResending(true);
    setDeliveryError('');
    try {
      const res = await authService.resendOtp(normalizedEmail, 'RESET_PASSWORD');
      if (res.success) {
        applyOtpResponse(normalizedEmail, res);
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to resend reset code.';
      toast.error(errMsg);
      setDeliveryError(errMsg);
    } finally {
      setResending(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      toast.error('Please enter your registered email address.');
      return;
    }

    if (!otp.trim()) {
      toast.error('Please enter the 6-digit reset code.');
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
      const res = await authService.resetPassword(normalizedEmail, otp.trim(), newPassword);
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

  return (
    <AuthWaveShell
      headerLabel={isResetStage ? 'Reset Password' : 'Forgot Password'}
      greeting={isResetStage ? 'Set New Password' : 'Forgot Password'}
      subtitle={
        isResetStage
          ? 'Enter your 6-digit reset code and choose a new password.'
          : 'Enter your registered email to receive a 6-digit code.'
      }
    >
      <form
        onSubmit={isResetStage ? handleResetSubmit : handleRequestCode}
        className="space-y-4 text-left"
      >
        {/* Generated OTP / delivery status banner directly above Registered Email Address */}
        <OtpDeliveryStatusCard
          devOtp={devOtp}
          emailDelivered={emailDelivered}
          deliveryError={deliveryError}
          email={email.trim()}
          onAutoFill={(code) => setOtp(code)}
        />

        <div>
          <label
            htmlFor="forgot-password-email"
            className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1"
          >
            Registered Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400/80 absolute left-1 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              id="forgot-password-email"
              required
              autoComplete="email"
              placeholder="e.g. name@gmail.com"
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              className={AUTH_UNDERLINE_INPUT}
            />
          </div>
          <EmailTypoNotice
            email={email}
            onApply={(corrected) => handleEmailChange(corrected)}
          />
        </div>

        {!isResetStage ? (
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 shadow-md shadow-brand-red/20 flex items-center justify-center gap-2 disabled:opacity-50 transition-all mt-2"
          >
            <span>{loading ? 'Sending Code...' : 'Send Reset Code'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="reset-otp-code"
                  className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider"
                >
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
                id="reset-otp-code"
                type="text"
                required
                maxLength={6}
                placeholder="••••••"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="auth-underline-input w-full px-3 py-2.5 border-0 border-b border-slate-200 rounded-none bg-transparent text-slate-900 text-center text-xl font-bold tracking-[0.3em] placeholder:text-slate-400 placeholder:opacity-45 focus:border-brand-red focus:ring-0 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="sr-only">New Password</label>
              <PasswordInput
                variant="underline"
                autoComplete="new-password"
                placeholder="New Password (min. 6 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div>
              <label className="sr-only">Confirm New Password</label>
              <PasswordInput
                variant="underline"
                autoComplete="new-password"
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 shadow-md shadow-brand-red/20 flex items-center justify-center gap-2 disabled:opacity-50 transition-all mt-2"
            >
              <span>{loading ? 'Updating Password...' : 'Reset Password'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </>
        )}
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
    </AuthWaveShell>
  );
}

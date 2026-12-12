import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, ArrowRight } from 'lucide-react';
import PasswordInput from '../components/PasswordInput';
import EmailTypoNotice from '../components/EmailTypoNotice';
import AuthWaveShell from '../components/AuthWaveShell';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';

const UNDERLINE_INPUT =
  'w-full pl-8 pr-3 py-2.5 border-0 border-b border-slate-200 rounded-none bg-transparent text-slate-900 text-sm placeholder:text-slate-400 placeholder:opacity-45 focus:border-brand-red focus:ring-0 outline-none transition-colors';

export default function Register() {
  const location = useLocation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: location.state?.prefillEmail || '',
    mobileNumber: '',
    password: '',
    confirmPassword: '',
    termsAgreed: true
  });
  const [loading, setLoading] = useState(false);

  const updateField = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    if (formData.password.trim().length < 6) {
      toast.error('Password must be at least 6 non-space characters.');
      return;
    }

    if (!formData.termsAgreed) {
      toast.error('Please agree to terms and conditions.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        mobileNumber: formData.mobileNumber.trim(),
        password: formData.password,
        termsAgreed: formData.termsAgreed
      };

      const res = await authService.register(payload);
      if (res.success) {
        const targetEmail = res.email || payload.email;
        sessionStorage.setItem('pendingVerifyEmail', targetEmail);
        if (res.emailDelivered === false && !res.devOtp) {
          toast.error(res.message || 'Account created, but we could not send the verification email.');
        } else {
          toast.success(res.message);
        }
        navigate('/verify-otp', {
          state: {
            email: targetEmail,
            devOtp: res.devOtp,
            emailDelivered: res.emailDelivered
          }
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthWaveShell
      headerLabel="Sign Up"
      greeting="Hey, Welcome!"
      subtitle="Create your account to verify via 6-digit email OTP"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="reg-name" className="sr-only">
            Full Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400/80 absolute left-1 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="reg-name"
              type="text"
              required
              autoComplete="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={updateField('name')}
              className={UNDERLINE_INPUT}
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-email" className="sr-only">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400/80 absolute left-1 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={updateField('email')}
              className={UNDERLINE_INPUT}
            />
          </div>
          <EmailTypoNotice
            email={formData.email}
            onApply={(corrected) => setFormData((prev) => ({ ...prev, email: corrected }))}
          />
        </div>

        <div>
          <label htmlFor="reg-mobile" className="sr-only">
            Mobile Number
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-slate-400/80 absolute left-1 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="reg-mobile"
              type="tel"
              required
              autoComplete="tel"
              placeholder="Mobile Number"
              value={formData.mobileNumber}
              onChange={updateField('mobileNumber')}
              className={UNDERLINE_INPUT}
            />
          </div>
        </div>

        <div>
          <label className="sr-only">Password</label>
          <PasswordInput
            variant="underline"
            autoComplete="new-password"
            placeholder="Password (min. 6 characters)"
            value={formData.password}
            onChange={updateField('password')}
          />
        </div>

        <div>
          <label className="sr-only">Confirm Password</label>
          <PasswordInput
            variant="underline"
            autoComplete="new-password"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={updateField('confirmPassword')}
          />
        </div>

        <label className="flex items-center gap-2 pt-1 text-[11px] text-slate-500 cursor-pointer select-none">
          <input
            type="checkbox"
            required
            checked={formData.termsAgreed}
            onChange={(e) => setFormData((prev) => ({ ...prev, termsAgreed: e.target.checked }))}
            className="w-3.5 h-3.5 rounded border-slate-300 text-brand-red focus:ring-brand-red accent-brand-red"
          />
          <span>I agree to the Terms of Service &amp; Privacy Policy</span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 shadow-md shadow-brand-red/20 flex items-center justify-center gap-2 disabled:opacity-50 transition-all mt-2"
        >
          <span>{loading ? 'Creating Account...' : 'Sign Up'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="text-center pt-2 text-xs text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-brand-red hover:underline">
          Sign In
        </Link>
      </div>
    </AuthWaveShell>
  );
}

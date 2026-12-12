import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';
import PasswordInput from '../components/PasswordInput';
import AuthWaveShell from '../components/AuthWaveShell';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { getRememberedEmail, setRememberedEmail } from '../utils/authStorage';

const UNDERLINE_INPUT =
  'w-full pl-8 pr-3 py-2.5 border-0 border-b border-slate-200 rounded-none bg-transparent text-slate-900 text-sm placeholder:text-slate-400 placeholder:opacity-45 focus:border-brand-red focus:ring-0 outline-none transition-colors';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginUser } = useAuth();

  const savedEmail = getRememberedEmail();
  const [email, setEmail] = useState(savedEmail);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(savedEmail ? true : true);
  const [loading, setLoading] = useState(false);

  const from = location.state?.from
    ? `${location.state.from.pathname || '/dashboard'}${location.state.from.search || ''}`
    : '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Please enter email and password.');
      return;
    }

    setLoading(true);
    try {
      const normalizedEmail = email.trim();
      const res = await authService.login({
        email: normalizedEmail,
        password,
        rememberMe
      });
      if (res.success) {
        setRememberedEmail(rememberMe ? normalizedEmail : '');
        toast.success(res.message || 'Login successful!');
        loginUser(res.user, res.token, res.donorProfile, rememberMe);
        navigate(from, { replace: true });
      }
    } catch (err) {
      const data = err.response?.data;
      if (data && data.isEmailVerified === false) {
        const targetEmail = data.email || email;
        sessionStorage.setItem('pendingVerifyEmail', targetEmail);
        toast.error(data.message || 'Please verify your email to log in. OTP sent.');
        navigate('/verify-otp', {
          state: {
            email: targetEmail,
            devOtp: data.devOtp,
            emailDelivered: data.emailDelivered
          }
        });
      } else {
        toast.error(data?.message || 'Login failed. Please check credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthWaveShell
      headerLabel="Sign In"
      greeting="Welcome Back!"
      subtitle="Sign in with your verified BloodHero account"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="login-email" className="sr-only">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400/80 absolute left-1 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={UNDERLINE_INPUT}
            />
          </div>
        </div>

        <div>
          <label className="sr-only">Password</label>
          <PasswordInput
            variant="underline"
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {/* Remember Me & Forgot Password Row */}
        <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
          <label className="inline-flex items-center gap-2 text-slate-500 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-slate-300 text-brand-red focus:ring-brand-red accent-brand-red"
            />
            <span>Remember me</span>
          </label>

          <Link
            to="/forgot-password"
            className="text-brand-red font-semibold hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 shadow-md shadow-brand-red/20 flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
        >
          <span>{loading ? 'Signing In...' : 'Log In'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="text-center pt-2 text-xs text-slate-500">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-bold text-brand-red hover:underline">
          Signup
        </Link>
      </div>
    </AuthWaveShell>
  );
}

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Droplet,
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Bell,
  Lock
} from 'lucide-react';
import PasswordInput from '../components/PasswordInput';
import EmailTypoNotice from '../components/EmailTypoNotice';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';

const INPUT_BASE =
  'w-full py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm placeholder:text-slate-400 placeholder:opacity-45 focus:border-brand-red focus:ring-2 focus:ring-brand-red/15 outline-none transition-all';
const INPUT_WITH_ICON = `${INPUT_BASE} pl-11 pr-4`;
const INPUT_PLAIN = `${INPUT_BASE} px-4`;
const LABEL_CLASS = 'block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5';

const TRUST_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Verified Community Access',
    desc: 'Every account confirms email ownership via a 6-digit OTP before posting requests or scheduling donations.'
  },
  {
    icon: Lock,
    title: 'Privacy-First Contact Protection',
    desc: 'Donor phone numbers and emails stay masked in public searches until a verified request is accepted.'
  },
  {
    icon: Bell,
    title: 'Urgent Match & Camp Alerts',
    desc: 'Receive real-time notifications for compatible emergency requests and local drives in Nagercoil & Kanyakumari.'
  }
];

export default function Register() {
  const location = useLocation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: location.state?.prefillEmail || '',
    mobileNumber: '',
    password: '',
    confirmPassword: '',
    dateOfBirth: '',
    gender: 'Male',
    state: '',
    district: '',
    city: '',
    address: '',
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
        name: formData.name,
        email: formData.email,
        mobileNumber: formData.mobileNumber,
        password: formData.password,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        location: {
          state: formData.state,
          district: formData.district,
          city: formData.city,
          address: formData.address
        },
        termsAgreed: formData.termsAgreed
      };

      const res = await authService.register(payload);
      if (res.success) {
        const targetEmail = res.email || formData.email;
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
    <div className="auth-page min-h-screen py-10 sm:py-14 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="auth-card max-w-5xl w-full bg-white border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">

        {/* Left Editorial / Trust Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-[#2a1215] to-brand-red p-7 sm:p-10 text-white flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-xs border border-white/20 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
                <Droplet className="w-5 h-5 fill-white" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-white block leading-none">
                  Blood<span className="text-red-300">Hero</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-red-100/75">
                  Nagercoil · Kanyakumari
                </span>
              </div>
            </Link>

            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider bg-white/15 border border-white/20 px-3 py-1 rounded-full text-red-100">
                Voluntary Network
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                Become a Lifesaver in Your Community
              </h1>
              <p className="text-xs sm:text-sm text-red-100/80 leading-relaxed">
                Sign up once to manage donations, respond to urgent hospital requests, and join local blood drives.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              {TRUST_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 text-red-200" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-white">{item.title}</h3>
                      <p className="text-[11px] text-red-100/75 leading-relaxed mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-white/15 text-[11px] text-red-100/75 flex items-center justify-between gap-2">
            <span>A 6-digit OTP confirms your email right after signup.</span>
          </div>
        </div>

        {/* Right Structured Registration Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 space-y-6 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Create an Account
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter your details below to receive your verification code.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-slate-400 shrink-0">
              Fields marked * required
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Section 1: Contact Details */}
            <div className="space-y-3.5">
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                1. Contact Details
              </div>

              <div>
                <label htmlFor="reg-name" className={LABEL_CLASS}>
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400/80 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="e.g. Mohamed Shahid"
                    value={formData.name}
                    onChange={updateField('name')}
                    className={INPUT_WITH_ICON}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-email" className={LABEL_CLASS}>
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400/80 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="e.g. name@gmail.com"
                      value={formData.email}
                      onChange={updateField('email')}
                      className={INPUT_WITH_ICON}
                    />
                  </div>
                  <EmailTypoNotice
                    email={formData.email}
                    onApply={(corrected) => setFormData((prev) => ({ ...prev, email: corrected }))}
                  />
                </div>

                <div>
                  <label htmlFor="reg-mobile" className={LABEL_CLASS}>
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400/80 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-mobile"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="e.g. +91 98401 23456"
                      value={formData.mobileNumber}
                      onChange={updateField('mobileNumber')}
                      className={INPUT_WITH_ICON}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Security */}
            <div className="space-y-3.5 pt-2 border-t border-slate-100">
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                2. Account Security
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLASS}>
                    Password *
                  </label>
                  <PasswordInput
                    placeholder="Minimum 6 characters"
                    value={formData.password}
                    onChange={updateField('password')}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>
                    Confirm Password *
                  </label>
                  <PasswordInput
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={updateField('confirmPassword')}
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Personal & Location */}
            <div className="space-y-3.5 pt-2 border-t border-slate-100">
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                3. Personal &amp; Location
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-dob" className={LABEL_CLASS}>
                    Date of Birth
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400/80 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-dob"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={updateField('dateOfBirth')}
                      className={`${INPUT_WITH_ICON} ${!formData.dateOfBirth ? 'text-slate-400/60' : 'text-slate-900'}`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-gender" className={LABEL_CLASS}>
                    Gender
                  </label>
                  <select
                    id="reg-gender"
                    value={formData.gender}
                    onChange={updateField('gender')}
                    className={INPUT_PLAIN}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-district" className={LABEL_CLASS}>
                    District / Region
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400/80 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-district"
                      type="text"
                      placeholder="e.g. Kanyakumari"
                      value={formData.district}
                      onChange={updateField('district')}
                      className={INPUT_WITH_ICON}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-city" className={LABEL_CLASS}>
                    City / Town
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400/80 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-city"
                      type="text"
                      placeholder="e.g. Nagercoil"
                      value={formData.city}
                      onChange={updateField('city')}
                      className={INPUT_WITH_ICON}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Terms Agreement */}
            <div className="pt-1">
              <label className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  required
                  checked={formData.termsAgreed}
                  onChange={(e) => setFormData((prev) => ({ ...prev, termsAgreed: e.target.checked }))}
                  className="w-4 h-4 rounded text-brand-red focus:ring-brand-red accent-brand-red"
                />
                <span>I agree to the Terms of Service &amp; Privacy Policy</span>
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 shadow-md shadow-brand-red/15 flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
            >
              <span>{loading ? 'Creating Account & Sending OTP...' : 'Register Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Footer Link */}
          <div className="text-center pt-3 border-t border-slate-100 text-xs text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-brand-red hover:underline">
              Log In
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}

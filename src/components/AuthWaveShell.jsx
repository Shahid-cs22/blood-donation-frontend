import React from 'react';
import { Link } from 'react-router-dom';
import { Droplet, ShieldCheck, Lock, Bell } from 'lucide-react';

export const AUTH_UNDERLINE_INPUT =
  'auth-underline-input w-full pl-8 pr-3 py-2.5 border-0 border-b border-slate-200 rounded-none bg-transparent text-slate-900 text-sm placeholder:text-slate-400 placeholder:opacity-45 focus:border-brand-red focus:ring-0 outline-none transition-colors';

const DESKTOP_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: '6-Digit Email OTP Security',
    desc: 'Verified accounts protect donors, patients, and hospital coordinators.'
  },
  {
    icon: Lock,
    title: 'Privacy-First Directory',
    desc: 'Personal phone numbers remain masked until you accept a contact request.'
  },
  {
    icon: Bell,
    title: 'Instant Community Alerts',
    desc: 'Track blood requests, donation certificates, and drives in Nagercoil & Kanyakumari.'
  }
];

/**
 * Shared borderless Crimson Wave auth container:
 * keeps the compact wavy mobile card on phones (< lg) and expands into a
 * balanced two-column split layout with a vertical wave edge on laptops/desktops (>= lg).
 */
export default function AuthWaveShell({
  headerLabel,
  greeting,
  subtitle,
  children
}) {
  return (
    <div className="auth-page min-h-screen py-10 px-4 sm:px-6 flex items-center justify-center">
      <div className="auth-card max-w-[420px] lg:max-w-4xl w-full bg-white rounded-[30px] border-0 shadow-2xl overflow-hidden lg:grid lg:grid-cols-12 lg:min-h-[540px]">

        {/* Wavy Crimson Header (Top on Mobile, Left Split Column on Laptop/Desktop) */}
        <div className="relative bg-gradient-to-br from-[#530404] via-[#991B1B] to-[#BB2B29] pt-8 pb-16 px-6 lg:col-span-5 lg:py-12 lg:pl-10 lg:pr-14 text-center lg:text-left text-white flex flex-col justify-between">
          <div className="relative z-10 space-y-2 lg:space-y-6">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-red-100/85 hover:text-white transition-colors"
            >
              <Droplet className="w-3.5 h-3.5 fill-current" />
              <span>BloodHero · Nagercoil</span>
            </Link>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-[26px] lg:text-3xl font-extrabold tracking-tight text-white">
                {headerLabel}
              </h1>
              <p className="hidden lg:block text-xs text-red-100/80 leading-relaxed max-w-xs">
                Voluntary blood donor coordination across Kanyakumari district.
              </p>
            </div>

            <div className="hidden lg:block space-y-4 pt-3">
              {DESKTOP_HIGHLIGHTS.map((item) => {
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

          <p className="hidden lg:block relative z-10 text-[11px] text-red-100/70 pt-6 border-t border-white/15">
            Fast, verified donor connections in emergencies.
          </p>

          {/* Horizontal Wave (Mobile & Tablet) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 420 72"
            preserveAspectRatio="none"
            className="lg:hidden absolute bottom-0 left-0 w-full h-14 text-white drop-shadow-[0_-4px_6px_rgba(83,4,4,0.16)]"
          >
            <path
              fill="currentColor"
              d="M0,18 C32,54 68,54 96,26 C122,2 146,18 168,42 C192,66 226,64 252,32 C276,4 306,12 332,36 C362,62 394,48 420,14 L420,72 L0,72 Z"
            />
          </svg>

          {/* Vertical Right-Edge Wave (Desktop & Laptop) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 72 540"
            preserveAspectRatio="none"
            className="hidden lg:block absolute top-0 right-0 h-full w-12 text-white drop-shadow-[-4px_0_8px_rgba(83,4,4,0.14)]"
          >
            <path
              fill="currentColor"
              d="M22,0 C58,48 58,96 28,142 C4,180 18,218 44,254 C68,288 64,334 32,374 C4,410 14,456 38,494 C54,518 48,532 16,540 L72,540 L72,0 Z"
            />
          </svg>
        </div>

        {/* Form Body */}
        <div className="px-7 sm:px-9 lg:px-11 pt-2 pb-8 lg:py-10 lg:col-span-7 bg-white flex flex-col justify-center">
          <div className="w-full max-w-sm mx-auto space-y-6">
            <div className="text-center lg:text-left space-y-1">
              <h2 className="text-2xl font-extrabold text-brand-red tracking-tight">
                {greeting}
              </h2>
              {subtitle && (
                <p className="text-xs text-slate-400">
                  {subtitle}
                </p>
              )}
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

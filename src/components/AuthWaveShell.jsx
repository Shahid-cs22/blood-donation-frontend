import React from 'react';
import { Link } from 'react-router-dom';
import { Droplet } from 'lucide-react';

export const AUTH_UNDERLINE_INPUT =
  'w-full pl-8 pr-3 py-2.5 border-0 border-b border-slate-200 rounded-none bg-transparent text-slate-900 text-sm placeholder:text-slate-400 placeholder:opacity-45 focus:border-brand-red focus:ring-0 outline-none transition-colors';

/**
 * Shared mobile-first borderless wavy Crimson Red card layout for auth pages.
 */
export default function AuthWaveShell({
  headerLabel,
  greeting,
  subtitle,
  children
}) {
  return (
    <div className="auth-page min-h-screen py-10 px-4 sm:px-6 flex items-center justify-center">
      <div className="auth-card max-w-[420px] w-full bg-white rounded-[30px] border-0 shadow-2xl overflow-hidden">
        {/* Top Wavy Crimson Header */}
        <div className="relative bg-gradient-to-br from-[#530404] via-[#991B1B] to-[#BB2B29] pt-8 pb-16 px-6 text-center text-white">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-red-100/85 hover:text-white transition-colors mb-2"
          >
            <Droplet className="w-3.5 h-3.5 fill-current" />
            <span>BloodHero</span>
          </Link>

          <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-white">
            {headerLabel}
          </h1>

          {/* Organic Scalloped SVG Wave */}
          <svg
            aria-hidden="true"
            viewBox="0 0 420 72"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 w-full h-14 text-white drop-shadow-[0_-4px_6px_rgba(83,4,4,0.16)]"
          >
            <path
              fill="currentColor"
              d="M0,18 C32,54 68,54 96,26 C122,2 146,18 168,42 C192,66 226,64 252,32 C276,4 306,12 332,36 C362,62 394,48 420,14 L420,72 L0,72 Z"
            />
          </svg>
        </div>

        {/* Form Body */}
        <div className="px-7 sm:px-9 pt-2 pb-8 space-y-6 bg-white">
          <div className="text-center space-y-1">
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
  );
}

import React, { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';

const VARIANT_CLASSES = {
  boxed:
    'w-full pl-11 pr-11 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm placeholder:text-slate-400 placeholder:opacity-45 focus:border-brand-red focus:ring-2 focus:ring-brand-red/15 outline-none transition-all',
  underline:
    'auth-underline-input w-full pl-8 pr-9 py-2.5 border-0 border-b border-slate-200 rounded-none bg-transparent text-slate-900 text-sm placeholder:text-slate-400 placeholder:opacity-45 focus:border-brand-red focus:ring-0 outline-none transition-colors'
};

export default function PasswordInput({
  value,
  onChange,
  placeholder = 'Enter password',
  required = true,
  variant = 'boxed',
  className,
  autoComplete
}) {
  const [visible, setVisible] = useState(false);
  const inputClass = className || VARIANT_CLASSES[variant] || VARIANT_CLASSES.boxed;
  const isUnderline = variant === 'underline';

  return (
    <div className="relative">
      <Lock
        className={`w-4 h-4 text-slate-400/80 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
          isUnderline ? 'left-1' : 'left-4'
        }`}
      />
      <input
        type={visible ? 'text' : 'password'}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={inputClass}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
        className={`absolute top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-0.5 ${
          isUnderline ? 'right-1' : 'right-3.5'
        }`}
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

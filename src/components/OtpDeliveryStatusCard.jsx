import React from 'react';
import { Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

/**
 * Displays generated dev OTP codes, email delivery confirmations, or delivery
 * errors directly above the Registered Email Address input.
 */
export default function OtpDeliveryStatusCard({
  devOtp,
  emailDelivered,
  deliveryError,
  email,
  onAutoFill
}) {
  if (deliveryError) {
    return (
      <div
        role="alert"
        className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl p-3.5 text-xs text-left flex items-start gap-2.5"
      >
        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
        <p className="font-semibold leading-relaxed">{deliveryError}</p>
      </div>
    );
  }

  if (devOtp) {
    return (
      <div
        role="status"
        className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3.5 text-xs text-left shadow-xs"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-bold flex items-center gap-1.5 text-amber-800">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Generated OTP</span>
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono font-extrabold text-sm tracking-[0.2em] px-2.5 py-0.5 rounded-lg bg-white border border-amber-300 text-amber-950">
              {devOtp}
            </span>
            {onAutoFill && (
              <button
                type="button"
                onClick={() => onAutoFill(devOtp)}
                className="px-2.5 py-1 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold text-[11px] transition-colors"
              >
                Auto-fill
              </button>
            )}
          </div>
        </div>
        <p className="mt-1.5 text-[11px] text-amber-800 leading-relaxed">
          Your 6-digit password reset code is{' '}
          <strong className="font-mono text-amber-950">{devOtp}</strong> (Local Testing Mode). Enter it below to set your new password.
        </p>
      </div>
    );
  }

  if (emailDelivered === true) {
    return (
      <div
        role="status"
        className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-3.5 text-xs text-left flex items-start gap-2.5"
      >
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <p className="font-semibold leading-relaxed">
          Reset OTP sent{email ? ` to ${email}` : ''}. Check your Inbox and Spam or Promotions folder, then enter the 6-digit code below.
        </p>
      </div>
    );
  }

  if (emailDelivered === false) {
    return (
      <div
        role="alert"
        className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl p-3.5 text-xs text-left flex items-start gap-2.5"
      >
        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
        <p className="font-semibold leading-relaxed">
          The email service could not send the reset code right now. Try Resend Code after the email provider is configured.
        </p>
      </div>
    );
  }

  return null;
}

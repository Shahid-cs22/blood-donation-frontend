import React from 'react';
import { suggestEmailCorrection } from '../utils/emailTypoCheck';

/**
 * Renders a one-click suggestion banner when an email address looks like a common domain typo.
 */
export default function EmailTypoNotice({ email, onApply, actionLabel = 'Use' }) {
  const suggestion = suggestEmailCorrection(email);
  if (!suggestion) return null;

  return (
    <div className="mt-1.5 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-wrap items-center justify-between gap-2 text-left">
      <span>
        Possible email typo detected. Did you mean{' '}
        <strong className="font-semibold">{suggestion}</strong>?
      </span>
      {onApply && (
        <button
          type="button"
          onClick={() => onApply(suggestion)}
          className="px-2.5 py-1 rounded-md bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold text-[11px] transition-colors"
        >
          {actionLabel} {suggestion}
        </button>
      )}
    </div>
  );
}

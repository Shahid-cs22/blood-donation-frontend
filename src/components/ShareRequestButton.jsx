import React, { useState, useRef, useEffect } from 'react';
import { Share2, Copy, Link2, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  buildBloodRequestShareText,
  getBloodRequestShareUrl,
  copyToClipboard,
  shareOnWhatsApp,
  nativeShareBloodRequest
} from '../utils/shareBloodRequest';

export default function ShareRequestButton({ request, variant = 'card' }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const handleCopyMessage = async () => {
    const ok = await copyToClipboard(buildBloodRequestShareText(request));
    toast[ok ? 'success' : 'error'](
      ok ? 'Blood request details copied!' : 'Could not copy to clipboard.'
    );
    setOpen(false);
  };

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(getBloodRequestShareUrl(request));
    toast[ok ? 'success' : 'error'](
      ok ? 'Request link copied!' : 'Could not copy link.'
    );
    setOpen(false);
  };

  const handleWhatsApp = () => {
    shareOnWhatsApp(request);
    setOpen(false);
  };

  const handleNativeShare = async () => {
    try {
      await nativeShareBloodRequest(request);
      setOpen(false);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        toast.error('Could not open share dialog.');
      }
    }
  };

  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title="Share Blood Request"
        className={
          variant === 'compact'
            ? 'px-3 py-1.5 rounded-lg bg-slate-50 text-slate-700 border border-slate-200 hover:border-red-200 hover:text-brand-red text-xs font-bold transition-all flex items-center gap-1.5'
            : 'py-2.5 px-3.5 rounded-xl text-xs font-bold bg-slate-50 text-slate-700 border border-slate-200 hover:border-red-200 hover:text-brand-red transition-all flex items-center justify-center gap-1.5 shrink-0'
        }
      >
        <Share2 className="w-3.5 h-3.5" />
        <span>Share</span>
      </button>

      {open && (
        <div className="absolute right-0 bottom-full mb-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 p-1.5 z-30 text-left animate-in fade-in">
          <button
            type="button"
            onClick={handleWhatsApp}
            className="w-full px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 flex items-center gap-2 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>Share on WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={handleCopyMessage}
            className="w-full px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-brand-red flex items-center gap-2 transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-brand-red" />
            <span>Copy Details</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="w-full px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-2 transition-colors"
          >
            <Link2 className="w-3.5 h-3.5 text-slate-500" />
            <span>Copy Link</span>
          </button>

          {supportsNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-2 transition-colors border-t border-slate-100 mt-1 pt-2"
            >
              <Share2 className="w-3.5 h-3.5 text-slate-500" />
              <span>More Apps...</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

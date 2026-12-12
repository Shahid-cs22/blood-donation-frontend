import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  User,
  Phone,
  Calendar,
  MapPin,
  Mail,
  ShieldCheck,
  HeartHandshake
} from 'lucide-react';
import toast from 'react-hot-toast';
import { calculateDonorAge } from '../utils/donorAge';

const BLOOD_GROUPS = ['A+', 'A-', 'A1+', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const SECTION_CARD =
  'rounded-2xl bg-slate-50/75 border border-slate-200/70 p-4 sm:p-5 space-y-4';
const SECTION_TITLE =
  'text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 flex items-center gap-1.5';
const LABEL_CLASS =
  'block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5';
const INPUT_BASE =
  'w-full py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm placeholder:text-slate-400 placeholder:opacity-45 focus:border-brand-red focus:ring-2 focus:ring-brand-red/15 outline-none transition-all';
const INPUT_PLAIN = `${INPUT_BASE} px-3.5`;
const INPUT_ICON = `${INPUT_BASE} pl-10 pr-3.5`;

const toDateInputValue = (value) => {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
};

export default function EditDonorModal({
  donor,
  isOpen,
  onClose,
  onSave,
  isAdminMode = false
}) {
  const [formData, setFormData] = useState({
    name: '',
    bloodGroup: 'O+',
    dateOfBirth: '',
    gender: 'Not Specified',
    mobileNumber: '',
    email: '',
    district: '',
    city: '',
    state: '',
    area: '',
    lastDonationDate: '',
    preferredContact: 'In-App Request',
    bio: '',
    isAvailable: true,
    status: 'active'
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen && donor) {
      setFormData({
        name: donor.name || '',
        bloodGroup: donor.bloodGroup || 'O+',
        dateOfBirth: toDateInputValue(donor.dateOfBirth),
        gender: donor.gender || 'Not Specified',
        mobileNumber: donor.mobileNumber || '',
        email: donor.email || '',
        district: donor.district || '',
        city: donor.city || '',
        state: donor.state || '',
        area: donor.area || '',
        lastDonationDate: toDateInputValue(donor.lastDonationDate),
        preferredContact: donor.preferredContact || 'In-App Request',
        bio: donor.bio || '',
        isAvailable: donor.isAvailable !== undefined ? Boolean(donor.isAvailable) : true,
        status: donor.status || 'active'
      });
    }
  }, [isOpen, donor]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !donor) return null;

  const agePreview = calculateDonorAge(formData.dateOfBirth);
  const isAgeEligible = agePreview !== null && agePreview >= 18 && agePreview <= 65;

  const updateField = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.dateOfBirth && !isAgeEligible) {
      toast.error('Donor age must be between 18 and 65 years.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: formData.name,
        bloodGroup: formData.bloodGroup,
        dateOfBirth: formData.dateOfBirth || undefined,
        gender: formData.gender,
        mobileNumber: formData.mobileNumber,
        district: formData.district,
        city: formData.city,
        state: formData.state,
        area: formData.area,
        lastDonationDate: formData.lastDonationDate || null,
        preferredContact: formData.preferredContact,
        bio: formData.bio,
        isAvailable: formData.isAvailable
      };
      if (isAdminMode) {
        payload.email = formData.email;
        payload.status = formData.status;
      }
      await onSave(payload);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isAdminMode ? 'Edit Donor Record' : 'Edit My Donor Profile'}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in"
    >
      <div className="bg-white rounded-[28px] max-w-2xl w-full shadow-2xl border-0 relative max-h-[90vh] flex flex-col overflow-hidden">
        {/* Crimson Gradient Header */}
        <div className="bg-gradient-to-r from-[#530404] via-[#991B1B] to-[#BB2B29] px-5 sm:px-7 py-5 text-white shrink-0 relative">
          <button
            type="button"
            aria-label="Close donor modal"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-4 pr-10">
            <div className="w-14 h-14 rounded-2xl bg-white text-brand-red font-black text-xl flex items-center justify-center shadow-lg shrink-0">
              {formData.bloodGroup}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                  {isAdminMode ? 'Edit Donor Record' : 'Edit My Donor Profile'}
                </h3>
                {agePreview !== null && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isAgeEligible
                        ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-300/30'
                        : 'bg-amber-400/25 text-amber-100 border border-amber-300/40'
                    }`}
                  >
                    {agePreview} yrs {isAgeEligible ? '• Eligible' : '• Check Age (18-65)'}
                  </span>
                )}
              </div>
              <p className="text-xs text-red-100/85 truncate mt-0.5">
                {formData.name || 'Donor'} • Keep contact, blood group, and availability accurate
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
            {/* Section 1: Blood Group */}
            <div className={SECTION_CARD}>
              <div className="flex items-center justify-between gap-2">
                <span className={SECTION_TITLE}>Blood Group *</span>
                <span className="text-[11px] font-bold text-brand-red">
                  Selected: {formData.bloodGroup}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
                {BLOOD_GROUPS.map((bg) => {
                  const selected = formData.bloodGroup === bg;
                  return (
                    <button
                      type="button"
                      key={bg}
                      onClick={() => setFormData((prev) => ({ ...prev, bloodGroup: bg }))}
                      className={`py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                        selected
                          ? 'bg-brand-red text-white shadow-md shadow-brand-red/25 ring-2 ring-brand-red/20 scale-[1.03]'
                          : 'bg-white border border-slate-200 text-slate-700 hover:border-red-300 hover:text-brand-red'
                      }`}
                    >
                      {bg}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section 2: Personal & Contact */}
            <div className={SECTION_CARD}>
              <div className={SECTION_TITLE}>
                <User className="w-3.5 h-3.5 text-brand-red" />
                <span>Personal &amp; Contact Information</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="edit-donor-name" className={LABEL_CLASS}>
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="edit-donor-name"
                      type="text"
                      required
                      placeholder="Donor full name"
                      value={formData.name}
                      onChange={updateField('name')}
                      className={INPUT_ICON}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="edit-donor-phone" className={LABEL_CLASS}>
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="edit-donor-phone"
                      type="tel"
                      required
                      placeholder="10-digit mobile number"
                      value={formData.mobileNumber}
                      onChange={updateField('mobileNumber')}
                      className={INPUT_ICON}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="edit-donor-dob" className={LABEL_CLASS}>
                    Date of Birth *
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="edit-donor-dob"
                      type="date"
                      required
                      value={formData.dateOfBirth}
                      onChange={updateField('dateOfBirth')}
                      className={INPUT_ICON}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="edit-donor-gender" className={LABEL_CLASS}>
                    Gender *
                  </label>
                  <select
                    id="edit-donor-gender"
                    value={formData.gender}
                    onChange={updateField('gender')}
                    className={INPUT_PLAIN}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Not Specified">Not Specified</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3: Location */}
            <div className={SECTION_CARD}>
              <div className={SECTION_TITLE}>
                <MapPin className="w-3.5 h-3.5 text-brand-red" />
                <span>Location Details</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="edit-donor-district" className={LABEL_CLASS}>
                    District *
                  </label>
                  <input
                    id="edit-donor-district"
                    type="text"
                    required
                    placeholder="e.g. Kanyakumari"
                    value={formData.district}
                    onChange={updateField('district')}
                    className={INPUT_PLAIN}
                  />
                </div>

                <div>
                  <label htmlFor="edit-donor-city" className={LABEL_CLASS}>
                    City / Town *
                  </label>
                  <input
                    id="edit-donor-city"
                    type="text"
                    required
                    placeholder="e.g. Nagercoil"
                    value={formData.city}
                    onChange={updateField('city')}
                    className={INPUT_PLAIN}
                  />
                </div>

                <div>
                  <label htmlFor="edit-donor-state" className={LABEL_CLASS}>
                    State
                  </label>
                  <input
                    id="edit-donor-state"
                    type="text"
                    placeholder="e.g. Tamil Nadu"
                    value={formData.state}
                    onChange={updateField('state')}
                    className={INPUT_PLAIN}
                  />
                </div>

                <div>
                  <label htmlFor="edit-donor-area" className={LABEL_CLASS}>
                    Area / Locality
                  </label>
                  <input
                    id="edit-donor-area"
                    type="text"
                    placeholder="e.g. Vadasery"
                    value={formData.area}
                    onChange={updateField('area')}
                    className={INPUT_PLAIN}
                  />
                </div>
              </div>
            </div>

            {/* Section 4: Donation Preferences & Availability */}
            <div className={SECTION_CARD}>
              <div className={SECTION_TITLE}>
                <HeartHandshake className="w-3.5 h-3.5 text-brand-red" />
                <span>Donation Readiness &amp; Bio</span>
              </div>

              {/* Interactive Availability Toggle Card */}
              <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-white border border-slate-200">
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Available for Blood Donation
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {formData.isAvailable
                      ? 'Visible to compatible urgent requests in your area.'
                      : 'Paused from matching until you toggle availability back on.'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={formData.isAvailable}
                  aria-label="Available for Blood Donation"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, isAvailable: !prev.isAvailable }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    formData.isAvailable ? 'bg-emerald-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                      formData.isAvailable ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="edit-donor-last-date" className={LABEL_CLASS}>
                    Last Donation Date
                  </label>
                  <input
                    id="edit-donor-last-date"
                    type="date"
                    value={formData.lastDonationDate}
                    onChange={updateField('lastDonationDate')}
                    className={INPUT_PLAIN}
                  />
                </div>

                <div>
                  <label htmlFor="edit-donor-preferred" className={LABEL_CLASS}>
                    Preferred Contact
                  </label>
                  <select
                    id="edit-donor-preferred"
                    value={formData.preferredContact}
                    onChange={updateField('preferredContact')}
                    className={INPUT_PLAIN}
                  >
                    <option value="In-App Request">In-App Request</option>
                    <option value="Phone">Phone</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Email">Email</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="edit-donor-bio" className={`${LABEL_CLASS} mb-0`}>
                    Donor Bio / Notes
                  </label>
                  <span className="text-[10px] font-semibold text-slate-400">
                    {formData.bio.length}/300
                  </span>
                </div>
                <textarea
                  id="edit-donor-bio"
                  rows={2}
                  maxLength={300}
                  placeholder="Optional availability timing or note for coordinators..."
                  value={formData.bio}
                  onChange={updateField('bio')}
                  className={INPUT_PLAIN}
                />
              </div>
            </div>

            {/* Section 5: Admin Settings */}
            {isAdminMode && (
              <div className="rounded-2xl bg-amber-50/60 border border-amber-200/80 p-4 sm:p-5 space-y-4">
                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Controls</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="edit-donor-email" className={LABEL_CLASS}>
                      Email (Optional)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="edit-donor-email"
                        type="email"
                        placeholder="Leave blank if not provided"
                        value={formData.email}
                        onChange={updateField('email')}
                        className={INPUT_ICON}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="edit-donor-status" className={LABEL_CLASS}>
                      Profile Status
                    </label>
                    <select
                      id="edit-donor-status"
                      value={formData.status}
                      onChange={updateField('status')}
                      className={INPUT_PLAIN}
                    >
                      <option value="active">Active</option>
                      <option value="paused">Paused</option>
                      <option value="deactivated">Deactivated</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Footer Actions */}
          <div className="px-5 sm:px-6 py-4 bg-white/95 backdrop-blur-md border-t border-slate-100 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 shadow-md shadow-brand-red/20 flex items-center gap-1.5 disabled:opacity-50 transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

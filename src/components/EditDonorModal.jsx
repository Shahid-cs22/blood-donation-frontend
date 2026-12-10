import React, { useState, useEffect } from 'react';
import { X, Save, Droplet } from 'lucide-react';
import toast from 'react-hot-toast';
import { calculateDonorAge } from '../utils/donorAge';

const BLOOD_GROUPS = ['A+', 'A-', 'A1+', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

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
    gender: 'Male',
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.dateOfBirth && (agePreview === null || agePreview < 18 || agePreview > 65)) {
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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs"
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full p-5 sm:p-8 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          aria-label="Close donor modal"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-200 text-brand-red flex items-center justify-center">
            <Droplet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              {isAdminMode ? 'Edit Donor Record' : 'Edit My Donor Profile'}
            </h3>
            <p className="text-xs text-slate-500">
              Update blood group, date of birth, phone number, or availability details.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Blood Group Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Blood Group *
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
              {BLOOD_GROUPS.map((bg) => {
                const selected = formData.bloodGroup === bg;
                return (
                  <button
                    type="button"
                    key={bg}
                    onClick={() => setFormData({ ...formData, bloodGroup: bg })}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      selected
                        ? 'bg-brand-red text-white shadow-xs'
                        : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-red-200'
                    }`}
                  >
                    {bg}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name & Mobile Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={formData.mobileNumber}
                onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
              />
            </div>
          </div>

          {/* DOB & Gender */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Date of Birth * {agePreview !== null && <span className="text-brand-red">({agePreview} yrs)</span>}
              </label>
              <input
                type="date"
                required
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Gender *
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Not Specified">Not Specified</option>
              </select>
            </div>
          </div>

          {/* District & City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                District *
              </label>
              <input
                type="text"
                required
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                City / Town *
              </label>
              <input
                type="text"
                required
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
              />
            </div>
          </div>

          {/* State & Area */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                State
              </label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Area / Locality
              </label>
              <input
                type="text"
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
              />
            </div>
          </div>

          {/* Last Donation & Preferred Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Last Donation Date
              </label>
              <input
                type="date"
                value={formData.lastDonationDate}
                onChange={(e) => setFormData({ ...formData, lastDonationDate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Preferred Contact
              </label>
              <select
                value={formData.preferredContact}
                onChange={(e) => setFormData({ ...formData, preferredContact: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
              >
                <option value="In-App Request">In-App Request</option>
                <option value="Phone">Phone</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Email">Email</option>
              </select>
            </div>
          </div>

          {isAdminMode && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  placeholder="Leave blank if not provided"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Profile Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
                >
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="deactivated">Deactivated</option>
                </select>
              </div>
            </div>
          )}

          {/* Bio */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Donor Bio / Notes
            </label>
            <textarea
              rows={2}
              maxLength={300}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
            />
          </div>

          {/* Availability */}
          <label className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer">
            <span className="text-xs font-bold text-slate-800">
              Available for Donation
            </span>
            <input
              type="checkbox"
              checked={formData.isAvailable}
              onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
              className="w-4 h-4 rounded text-brand-red focus:ring-brand-red accent-brand-red"
            />
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 shadow-xs flex items-center gap-1.5 disabled:opacity-50"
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

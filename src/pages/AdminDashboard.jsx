import React, { useState, useEffect } from 'react';
import {
  Users,
  Heart,
  Droplet,
  AlertCircle,
  Calendar,
  Download,
  Shield,
  CheckCircle,
  XCircle,
  PlusCircle,
  Search,
  Activity,
  Layers,
  BarChart3,
  Clock,
  Phone,
  Pencil,
  Upload,
  Mail,
  Send,
  X,
  Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService, contactRequestService } from '../services/adminService';
import { campService } from '../services/campService';
import { bloodRequestService } from '../services/bloodRequestService';
import { donationService } from '../services/donationService';
import StatCard from '../components/StatCard';
import EditDonorModal from '../components/EditDonorModal';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [bloodGroups, setBloodGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tabs: overview, users, donors, requests, camps
  const [tab, setTab] = useState('overview');

  // Sub-lists
  const [userList, setUserList] = useState([]);
  const [donorList, setDonorList] = useState([]);
  const [requestList, setRequestList] = useState([]);
  const [donationList, setDonationList] = useState([]);
  const [campList, setCampList] = useState([]);
  const [contactInquiryList, setContactInquiryList] = useState([]);
  const [tabLoading, setTabLoading] = useState(false);
  const [tabError, setTabError] = useState('');

  // Camp Creation / Edit Modal state
  const [showCampModal, setShowCampModal] = useState(false);
  const [editingCampId, setEditingCampId] = useState(null);

  // Donor JSON Import Modal state
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingDonor, setEditingDonor] = useState(null);
  const [importJsonText, setImportJsonText] = useState('');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [campForm, setCampForm] = useState({
    campName: '',
    description: '',
    date: '',
    startTime: '09:00 AM',
    endTime: '04:00 PM',
    venue: '',
    address: '',
    city: '',
    district: '',
    organizer: '',
    contactPhone: '',
    registrationLimit: 100
  });

  // Email Diagnostics state
  const [healthInfo, setHealthInfo] = useState(null);
  const [testEmailTarget, setTestEmailTarget] = useState('');
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailDiagnosticResult, setEmailDiagnosticResult] = useState(null);

  const loadAdminStats = async () => {
    setLoading(true);
    try {
      const [res, healthRes] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getHealth().catch(() => null)
      ]);
      if (res.success) {
        setStats(res.stats);
        setBloodGroups(res.bloodGroupDistribution || []);
      }
      if (healthRes) {
        setHealthInfo(healthRes);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load admin analytics.');
    } finally {
      setLoading(false);
    }
  };

  const loadTabContent = async () => {
    setTabLoading(true);
    setTabError('');
    try {
      if (tab === 'users') {
        const res = await adminService.getUsers({ limit: 100 });
        if (res.success) setUserList(res.users || []);
      } else if (tab === 'donors') {
        const res = await adminService.getDonors({ limit: 100 });
        if (res.success) setDonorList(res.donors || []);
      } else if (tab === 'requests') {
        const res = await bloodRequestService.getAllRequests({ status: 'All', limit: 100 });
        if (res.success) setRequestList(res.requests || []);
      } else if (tab === 'donations') {
        const res = await donationService.getAllDonations({ limit: 100 });
        if (res.success) setDonationList(res.donations || []);
      } else if (tab === 'camps') {
        const res = await campService.getCamps({ status: 'All', limit: 50 });
        if (res.success) setCampList(res.camps || []);
      } else if (tab === 'contact-requests') {
        const res = await contactRequestService.getAdminContactRequests();
        if (res.success) setContactInquiryList(res.requests || []);
      }
    } catch (err) {
      console.error(err);
      setTabError(err.response?.data?.message || 'Failed to load data for this section.');
    } finally {
      setTabLoading(false);
    }
  };

  useEffect(() => {
    loadAdminStats();
  }, []);

  useEffect(() => {
    if (tab !== 'overview') {
      loadTabContent();
    }
  }, [tab]);

  useEffect(() => {
    if (!showCampModal && !showImportModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowCampModal(false);
        setShowImportModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showCampModal, showImportModal]);

  // Toggle user suspension
  const handleToggleSuspend = async (userId) => {
    try {
      const res = await adminService.toggleUserSuspension(userId);
      if (res.success) {
        toast.success(res.message);
        loadTabContent();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update user.');
    }
  };

  // Toggle user role
  const handleToggleRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const res = await adminService.updateUserRole(userId, newRole);
      if (res.success) {
        toast.success(res.message);
        loadTabContent();
      }
    } catch (err) {
      toast.error('Could not update role.');
    }
  };

  // Approve or update blood request status
  const handleRequestStatus = async (reqId, status) => {
    try {
      const res = await bloodRequestService.updateRequestStatus(reqId, status);
      if (res.success) {
        toast.success(`Request status updated to ${status}.`);
        await Promise.all([loadAdminStats(), loadTabContent()]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    }
  };

  // Verify, complete, or cancel scheduled donation (Admin)
  const handleDonationStatus = async (donationId, status) => {
    try {
      const res = await donationService.updateDonationStatus(donationId, status);
      if (res.success) {
        toast.success(res.message || `Donation updated to ${status}.`);
        await Promise.all([loadAdminStats(), loadTabContent()]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update donation status.');
    }
  };

  const resetCampForm = () => {
    setEditingCampId(null);
    setCampForm({
      campName: '',
      description: '',
      date: '',
      startTime: '09:00 AM',
      endTime: '04:00 PM',
      venue: '',
      address: '',
      city: '',
      district: '',
      organizer: '',
      contactPhone: '',
      registrationLimit: 100
    });
  };

  const handleOpenEditCamp = (camp) => {
    setEditingCampId(camp._id);
    setCampForm({
      campName: camp.campName || '',
      description: camp.description || '',
      date: camp.date ? new Date(camp.date).toISOString().split('T')[0] : '',
      startTime: camp.startTime || '09:00 AM',
      endTime: camp.endTime || '04:00 PM',
      venue: camp.venue || '',
      address: camp.address || '',
      city: camp.city || '',
      district: camp.district || '',
      organizer: camp.organizer || '',
      contactPhone: camp.contactPhone || '',
      registrationLimit: camp.registrationLimit || 100
    });
    setShowCampModal(true);
  };

  const handleDeleteCamp = async (campId) => {
    if (!window.confirm('Remove this donation camp and its registrations?')) return;
    try {
      const res = await campService.deleteCamp(campId);
      if (res.success) {
        toast.success(res.message || 'Camp deleted.');
        await Promise.all([loadAdminStats(), loadTabContent()]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete camp.');
    }
  };

  // Import Donors JSON
  const handleImportFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImportJsonText(String(ev.target?.result || ''));
      setImportResult(null);
    };
    reader.readAsText(file);
  };

  const handleImportDonors = async (e) => {
    e.preventDefault();
    if (!importJsonText.trim()) {
      toast.error('Please upload a JSON file or paste JSON donor data.');
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(importJsonText);
    } catch {
      toast.error('Invalid JSON format. Please check the file contents.');
      return;
    }

    setImporting(true);
    try {
      const res = await adminService.importDonors(parsed);
      if (res.success) {
        setImportResult(res.summary);
        toast.success(res.message);
        await Promise.all([loadAdminStats(), loadTabContent()]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to import donors.');
    } finally {
      setImporting(false);
    }
  };

  // Update donor record (Admin)
  const handleAdminUpdateDonor = async (payload) => {
    if (!editingDonor) return;
    try {
      const res = await adminService.updateDonor(editingDonor._id, payload);
      if (res.success) {
        toast.success(res.message || 'Donor record updated!');
        setEditingDonor(null);
        await Promise.all([loadAdminStats(), loadTabContent()]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update donor record.');
    }
  };

  // Respond to directory donor contact request (Admin)
  const handleContactInquiryResponse = async (id, status) => {
    try {
      const res = await contactRequestService.respondToContactRequest(id, status);
      if (res.success) {
        toast.success(`Contact inquiry marked as ${status}.`);
        loadTabContent();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update contact inquiry.');
    }
  };

  // Send diagnostic email from Admin Overview
  const handleSendDiagnosticEmail = async (e) => {
    e.preventDefault();
    if (!testEmailTarget.trim()) {
      toast.error('Please enter a recipient email address.');
      return;
    }
    setTestingEmail(true);
    setEmailDiagnosticResult(null);
    try {
      const res = await adminService.testEmail(testEmailTarget.trim());
      setEmailDiagnosticResult({ success: true, message: res.message, messageId: res.messageId });
      toast.success(res.message || 'Diagnostic email accepted.');
    } catch (err) {
      const errData = err.response?.data;
      const msg = errData?.error || errData?.message || 'Failed to deliver diagnostic email.';
      setEmailDiagnosticResult({ success: false, message: msg });
      toast.error(msg);
    } finally {
      setTestingEmail(false);
    }
  };

  // Create / Update Camp
  const handleCreateCamp = async (e) => {
    e.preventDefault();
    const payload = {
      ...campForm,
      district: campForm.district.trim() || campForm.city.trim(),
      registrationLimit: parseInt(campForm.registrationLimit, 10) || 100
    };
    try {
      const res = editingCampId
        ? await campService.updateCamp(editingCampId, payload)
        : await campService.createCamp(payload);
      if (res.success) {
        toast.success(editingCampId ? 'Donation camp updated successfully!' : 'Donation camp created successfully!');
        setShowCampModal(false);
        resetCampForm();
        await Promise.all([loadAdminStats(), loadTabContent()]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save camp.');
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview & KPIs', icon: BarChart3 },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'donors', label: 'Donor Records', icon: Heart },
    { id: 'requests', label: 'Blood Requests', icon: AlertCircle },
    { id: 'donations', label: 'Donations', icon: Droplet },
    { id: 'contact-requests', label: 'Contact Inquiries', icon: Phone },
    { id: 'camps', label: 'Donation Camps', icon: Calendar }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-brand-red rounded-2xl p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
            Security Level: Administrator
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
            Platform Admin Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-200">
            Real-time management of users, donors, emergency requests, camps, and CSV report export.
          </p>
        </div>

        {/* CSV Export Dropdown / Buttons */}
        <div className="grid grid-cols-3 sm:flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => adminService.downloadCsv('donors', 'blood_donors.csv').catch(() => toast.error('Failed to export donors CSV.'))}
            className="px-2.5 sm:px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-[11px] sm:text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 text-center"
          >
            <Download className="w-3.5 h-3.5 text-brand-red shrink-0" />
            <span className="hidden sm:inline">Donors CSV</span>
            <span className="sm:hidden">Donors</span>
          </button>
          <button
            type="button"
            onClick={() => adminService.downloadCsv('requests', 'blood_requests.csv').catch(() => toast.error('Failed to export requests CSV.'))}
            className="px-2.5 sm:px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-[11px] sm:text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 text-center"
          >
            <Download className="w-3.5 h-3.5 text-brand-red shrink-0" />
            <span className="hidden sm:inline">Requests CSV</span>
            <span className="sm:hidden">Requests</span>
          </button>
          <button
            type="button"
            onClick={() => adminService.downloadCsv('donations', 'donations.csv').catch(() => toast.error('Failed to export donations CSV.'))}
            className="px-2.5 sm:px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-[11px] sm:text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 text-center"
          >
            <Download className="w-3.5 h-3.5 text-brand-red shrink-0" />
            <span className="hidden sm:inline">Donations CSV</span>
            <span className="sm:hidden">Donations</span>
          </button>
        </div>
      </div>

      {/* Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-5 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
                active
                  ? 'bg-brand-red text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {(loading || tabLoading) && (
        <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-500 flex items-center gap-2">
          <span className="inline-block w-3.5 h-3.5 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
          <span>Loading live console data...</span>
        </div>
      )}

      {tabError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-2xl px-4 py-3 text-xs font-semibold flex items-center justify-between gap-2">
          <span>{tabError}</span>
          <button type="button" onClick={loadTabContent} className="underline font-bold">
            Retry
          </button>
        </div>
      )}

      {/* TAB CONTENT */}

      {/* 1. OVERVIEW & KPIS */}
      {tab === 'overview' && (
        <div className="space-y-8 animate-in fade-in">
          
          {/* 8 Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Registered Users" value={stats?.totalUsers || 0} icon={Users} color="dark" />
            <StatCard label="Active Donors" value={stats?.activeDonors || 0} icon={Heart} color="red" />
            <StatCard label="Total Requests" value={stats?.totalRequests || 0} icon={AlertCircle} color="amber" />
            <StatCard label="Completed Donations" value={stats?.completedDonations || 0} icon={CheckCircle} color="emerald" />
            <StatCard label="Pending Requests" value={stats?.pendingRequests || 0} icon={Clock} color="amber" />
            <StatCard label="Total Donations" value={stats?.totalDonations || 0} icon={Droplet} color="red" />
            <StatCard label="Total Donors Enrolled" value={stats?.totalDonors || 0} icon={Heart} color="emerald" />
            <StatCard label="Upcoming Camps" value={stats?.upcomingCamps || 0} icon={Calendar} color="blue" />
          </div>

          {/* Blood Group Distribution Grid */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-4">
              Registered Donors by Blood Group
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3">
              {['A+', 'A-', 'A1+', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => {
                const found = bloodGroups.find(b => b._id === bg);
                const count = found ? found.count : 0;
                return (
                  <div
                    key={bg}
                    className="p-4 rounded-xl bg-slate-50 text-center border border-slate-200"
                  >
                    <span className="text-2xl font-black text-brand-red block">
                      {bg}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 mt-1 block">
                      {count} {count === 1 ? 'Donor' : 'Donors'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Email Delivery Diagnostics */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-brand-red" />
                  <span>Email & OTP Delivery Diagnostics</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verify live transactional mail configuration for donor registration and password resets.
                </p>
              </div>
              {healthInfo && (() => {
                const transports = healthInfo.emailTransports || [];
                const isSmtpOnly = healthInfo.emailConfigured && transports.length > 0 && transports.every((t) => t === 'smtp');
                return (
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${
                      !healthInfo.emailConfigured
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : isSmtpOnly
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}
                  >
                    {!healthInfo.emailConfigured
                      ? 'Not Configured on Server'
                      : isSmtpOnly
                      ? 'SMTP Only (Blocked on Render Free)'
                      : `Active: ${transports.join(', ') || 'configured'}`}
                  </span>
                );
              })()}
            </div>

            {healthInfo?.emailConfigured && (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-xs">
                <p className="font-semibold">A configured provider is not a delivery test. Resend requires <code>EMAIL_FROM</code> to use a verified domain; a Gmail sender is rejected.</p>
                {(healthInfo.emailTransports || []).includes('smtp') && (
                  <p className="mt-1">Render Free blocks outbound SMTP ports (25, 465, 587). If you don’t own a sending domain, configure the secure Google Apps Script email webhook described in the backend setup guide.</p>
                )}
              </div>
            )}

            <form onSubmit={handleSendDiagnosticEmail} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="Enter a donor Gmail address to test delivery..."
                value={testEmailTarget}
                onChange={(e) => setTestEmailTarget(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
              />
              <button
                type="submit"
                disabled={testingEmail}
                className="px-5 py-2.5 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{testingEmail ? 'Sending Test...' : 'Send Test Email'}</span>
              </button>
            </form>

            {emailDiagnosticResult && (
              <div
                className={`p-3 rounded-xl border text-xs ${
                  emailDiagnosticResult.success
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <p className="font-semibold">{emailDiagnosticResult.message}</p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* 2. USER MANAGEMENT */}
      {tab === 'users' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">
              Registered Users ({userList.length})
            </h3>
          </div>

          <div className="overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0">
            <table className="w-full text-xs text-left min-w-[650px]">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-100">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Mobile</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Verified</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {userList.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{u.name}</td>
                    <td className="p-3 text-slate-500">{u.email}</td>
                    <td className="p-3 text-slate-500">{u.mobileNumber}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                        u.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3">
                      {u.isEmailVerified ? (
                        <span className="text-emerald-700 font-bold">Yes</span>
                      ) : (
                        <span className="text-rose-600 font-bold">No</span>
                      )}
                    </td>
                    <td className="p-3">
                      {u.isSuspended ? (
                        <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[10px]">Suspended</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">Active</span>
                      )}
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => handleToggleSuspend(u._id)}
                        className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                          u.isSuspended
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                        }`}
                      >
                        {u.isSuspended ? 'Reactivate' : 'Suspend'}
                      </button>
                      <button
                        onClick={() => handleToggleRole(u._id, u.role)}
                        className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-[11px] font-bold border border-slate-200"
                      >
                        {u.role === 'admin' ? 'Make User' : 'Make Admin'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. DONOR RECORDS */}
      {tab === 'donors' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 gap-3 flex-wrap">
            <h3 className="text-lg font-bold text-slate-900">
              Donor Directory (Admin Unmasked View - {donorList.length})
            </h3>
            <button
              onClick={() => {
                setImportResult(null);
                setShowImportModal(true);
              }}
              className="px-4 py-2 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 transition-all flex items-center gap-1.5 shadow-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import JSON</span>
            </button>
          </div>

          <div className="overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0">
            <table className="w-full text-xs text-left min-w-[650px]">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-100">
                <tr>
                  <th className="p-3">Donor Name</th>
                  <th className="p-3">Blood Group</th>
                  <th className="p-3">Direct Phone</th>
                  <th className="p-3">City / District</th>
                  <th className="p-3">Donations</th>
                  <th className="p-3">Available</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {donorList.map((d) => (
                  <tr key={d._id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{d.name}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-md bg-red-50 text-brand-red font-bold border border-red-200">
                        {d.bloodGroup}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-slate-700">{d.mobileNumber}</td>
                    <td className="p-3 text-slate-500">{d.city}, {d.district}</td>
                    <td className="p-3 font-bold">{d.totalDonations}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        d.isAvailable ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}>
                        {d.isAvailable ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditingDonor(d)}
                        className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-red-50 hover:text-brand-red border border-slate-200 text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. BLOOD REQUESTS */}
      {tab === 'requests' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">
              Manage Blood Requests ({requestList.length})
            </h3>
          </div>

          <div className="overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0">
            <table className="w-full text-xs text-left min-w-[650px]">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-100">
                <tr>
                  <th className="p-3">Request ID</th>
                  <th className="p-3">Patient</th>
                  <th className="p-3">Blood Type</th>
                  <th className="p-3">Hospital</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requestList.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-slate-700">{r.requestId}</td>
                    <td className="p-3 font-bold text-slate-900">{r.patientName}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-red-50 text-brand-red font-bold border border-red-200">
                        {r.bloodGroup} ({r.unitsRequired}U)
                      </span>
                    </td>
                    <td className="p-3 text-slate-500">{r.hospitalName}, {r.city}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                        r.priority === 'Critical' ? 'bg-red-600 text-white' : 'bg-red-50 text-brand-red border border-red-200'
                      }`}>
                        {r.priority}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-slate-700">{r.status}</td>
                    <td className="p-3 text-right space-x-1.5">
                      <button
                        onClick={() => handleRequestStatus(r._id, 'Approved')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[11px] hover:bg-emerald-100"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRequestStatus(r._id, 'Fulfilled')}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 font-bold text-[11px] hover:bg-blue-100"
                      >
                        Fulfilled
                      </button>
                      <button
                        onClick={() => handleRequestStatus(r._id, 'Rejected')}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 font-bold text-[11px] hover:bg-slate-200"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4b. DONATIONS MANAGEMENT */}
      {tab === 'donations' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Manage Donations & Certificates ({donationList.length})
              </h3>
              <p className="text-xs text-slate-500">
                Verify completed donations to issue certificates and update donor contribution totals.
              </p>
            </div>
          </div>

          {donationList.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No donation records found yet.
            </div>
          ) : (
            <div className="overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0">
              <table className="w-full text-xs text-left min-w-[720px]">
                <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-100">
                  <tr>
                    <th className="p-3">Donation ID</th>
                    <th className="p-3">Donor</th>
                    <th className="p-3">Blood Group</th>
                    <th className="p-3">Date & Center</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Certificate</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {donationList.map((dn) => (
                    <tr key={dn._id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-700">{dn.donationId}</td>
                      <td className="p-3 font-bold text-slate-900">{dn.donorName}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-red-50 text-brand-red font-bold border border-red-200">
                          {dn.bloodGroup} ({dn.units}U)
                        </span>
                      </td>
                      <td className="p-3 text-slate-500">
                        <div>{new Date(dn.donationDate).toLocaleDateString()}</div>
                        <div className="text-[11px]">{dn.hospitalName}, {dn.donationLocation}</div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          dn.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : dn.status === 'Scheduled' || dn.status === 'Confirmed'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                          {dn.status}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-slate-600">
                        {dn.certificateNumber || 'Pending'}
                      </td>
                      <td className="p-3 text-right space-x-1.5">
                        {dn.status !== 'Completed' && dn.status !== 'Cancelled' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDonationStatus(dn._id, 'Completed')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[11px] hover:bg-emerald-100"
                            >
                              Verify & Issue Cert
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDonationStatus(dn._id, 'Cancelled')}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 font-bold text-[11px] hover:bg-slate-200"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 5. CONTACT INQUIRIES */}
      {tab === 'contact-requests' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Donor Contact Inquiries ({contactInquiryList.length})
              </h3>
              <p className="text-xs text-slate-500">
                Approve or decline contact inquiries for directory donors without a linked user account.
              </p>
            </div>
          </div>

          {contactInquiryList.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No donor contact inquiries yet.
            </div>
          ) : (
            <div className="overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0">
              <table className="w-full text-xs text-left min-w-[720px]">
                <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-100">
                  <tr>
                    <th className="p-3">Requester</th>
                    <th className="p-3">Target Donor</th>
                    <th className="p-3">Patient & Hospital</th>
                    <th className="p-3">Message</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Coordination</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {contactInquiryList.map((cr) => {
                    const isDirectoryDonor = cr.donorId && !cr.donorId.userId;
                    return (
                      <tr key={cr._id} className="hover:bg-slate-50">
                        <td className="p-3">
                          <div className="font-bold text-slate-900">{cr.requesterName}</div>
                          <div className="text-[11px] font-mono text-slate-500">{cr.requesterPhone}</div>
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-slate-900">
                            {cr.donorId?.name || 'Donor'} ({cr.donorId?.bloodGroup || cr.bloodGroupRequired})
                          </div>
                          <div className="text-[11px] font-mono text-slate-500">{cr.donorId?.mobileNumber || ''}</div>
                        </td>
                        <td className="p-3">
                          <div className="font-semibold text-slate-800">{cr.patientName}</div>
                          <div className="text-[11px] text-slate-500">{cr.hospitalName} • {cr.urgency}</div>
                        </td>
                        <td className="p-3 max-w-xs text-slate-600 italic">"{cr.message}"</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            cr.status === 'Accepted'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : cr.status === 'Pending'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}>
                            {cr.status}
                          </span>
                        </td>
                        <td className="p-3 text-right space-x-1.5">
                          {isDirectoryDonor && cr.status === 'Pending' ? (
                            <>
                              <button
                                onClick={() => handleContactInquiryResponse(cr._id, 'Accepted')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[11px] hover:bg-emerald-100"
                              >
                                Approve & Share
                              </button>
                              <button
                                onClick={() => handleContactInquiryResponse(cr._id, 'Declined')}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 font-bold text-[11px] hover:bg-slate-200"
                              >
                                Decline
                              </button>
                            </>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              {isDirectoryDonor ? 'Handled' : 'User-managed'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 6. DONATION CAMPS */}
      {tab === 'camps' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Manage Donation Camps ({campList.length})
              </h3>
              <p className="text-xs text-slate-500">Add, view, and organize life-saver community camps.</p>
            </div>
            <button
              onClick={() => {
                resetCampForm();
                setShowCampModal(true);
              }}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 flex items-center justify-center gap-1.5 shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create New Camp</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
            {campList.map((c) => (
              <div
                key={c._id}
                className="p-5 rounded-xl border border-slate-200 bg-white space-y-2.5 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-red">
                      {new Date(c.date).toLocaleDateString()}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {c.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">{c.campName}</h4>
                  <p className="text-xs text-slate-500">{c.venue}, {c.city}</p>
                  <p className="text-xs font-bold text-slate-700">
                    Registrations: {c.registeredCount} / {c.registrationLimit}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleOpenEditCamp(c)}
                    className="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] inline-flex items-center justify-center gap-1"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCamp(c._id)}
                    className="py-1.5 px-3 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[11px] inline-flex items-center justify-center gap-1"
                    aria-label={`Delete ${c.campName}`}
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: EDIT DONOR RECORD */}
      <EditDonorModal
        donor={editingDonor}
        isOpen={Boolean(editingDonor)}
        onClose={() => setEditingDonor(null)}
        onSave={handleAdminUpdateDonor}
        isAdminMode={true}
      />

      {/* MODAL: IMPORT DONORS JSON */}
      {showImportModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Import Donors from JSON"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-8 shadow-2xl border border-slate-200 space-y-4 max-h-[85vh] overflow-y-auto relative">
            <button
              type="button"
              aria-label="Close import modal"
              onClick={() => setShowImportModal(false)}
              className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                Import Donors from JSON
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Upload a Firebase RTDB export JSON or paste donor records. Existing records are updated idempotently.
              </p>
            </div>

            <form onSubmit={handleImportDonors} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1.5 text-slate-700">
                  Select JSON File
                </label>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportFileChange}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-red-50 file:text-brand-red hover:file:bg-red-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1.5 text-slate-700">
                  Or Paste JSON Payload
                </label>
                <textarea
                  rows={6}
                  placeholder='{ "donors": { "001": { "name": "...", "bloodGroup": "B+", ... } } }'
                  value={importJsonText}
                  onChange={(e) => setImportJsonText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs font-mono outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                />
              </div>

              {importResult && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                  <p className="font-bold">
                    Processed {importResult.totalProcessed}: {importResult.created} created, {importResult.updated} updated, {importResult.skipped} skipped ({importResult.usersCreated} users created)
                  </p>
                  {importResult.errors?.length > 0 && (
                    <ul className="list-disc list-inside text-rose-700">
                      {importResult.errors.map((err, i) => (
                        <li key={i}>{err.name || err.externalId}: {err.error}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={importing}
                  className="px-6 py-2 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 shadow-xs disabled:opacity-50"
                >
                  {importing ? 'Importing...' : 'Run Import'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE / EDIT CAMP MODAL */}
      {showCampModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingCampId ? 'Edit Donation Camp' : 'Add New Blood Donation Camp'}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto relative">
            <button
              type="button"
              aria-label="Close camp modal"
              onClick={() => {
                setShowCampModal(false);
                resetCampForm();
              }}
              className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-xl font-bold text-slate-900 mb-4 pr-8">
              {editingCampId ? 'Edit Blood Donation Camp' : 'Add New Blood Donation Camp'}
            </h3>
            <form onSubmit={handleCreateCamp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-slate-700">Camp Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Red Cross Annual Mega Blood Drive"
                  value={campForm.campName}
                  onChange={(e) => setCampForm({ ...campForm, campName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-slate-700">Description *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Details about camp..."
                  value={campForm.description}
                  onChange={(e) => setCampForm({ ...campForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-700">Date *</label>
                  <input
                    type="date"
                    required
                    value={campForm.date}
                    onChange={(e) => setCampForm({ ...campForm, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-700">City *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Nagercoil"
                    value={campForm.city}
                    onChange={(e) => setCampForm({ ...campForm, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-700">District *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kanyakumari"
                    value={campForm.district}
                    onChange={(e) => setCampForm({ ...campForm, district: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-700">Start Time *</label>
                  <input
                    type="text"
                    required
                    placeholder="09:00 AM"
                    value={campForm.startTime}
                    onChange={(e) => setCampForm({ ...campForm, startTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-700">End Time *</label>
                  <input
                    type="text"
                    required
                    placeholder="04:00 PM"
                    value={campForm.endTime}
                    onChange={(e) => setCampForm({ ...campForm, endTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-700">Capacity</label>
                  <input
                    type="number"
                    min={1}
                    value={campForm.registrationLimit}
                    onChange={(e) => setCampForm({ ...campForm, registrationLimit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-700">Venue Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Community Auditorium"
                    value={campForm.venue}
                    onChange={(e) => setCampForm({ ...campForm, venue: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-700">Venue Address *</label>
                  <input
                    type="text"
                    required
                    placeholder="Full street address"
                    value={campForm.address}
                    onChange={(e) => setCampForm({ ...campForm, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-700">Organizer Organization *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rotary Club"
                    value={campForm.organizer}
                    onChange={(e) => setCampForm({ ...campForm, organizer: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 text-slate-700">Contact Phone *</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98401 12345"
                    value={campForm.contactPhone}
                    onChange={(e) => setCampForm({ ...campForm, contactPhone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowCampModal(false);
                    resetCampForm();
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 shadow-xs"
                >
                  {editingCampId ? 'Save Changes' : 'Create Camp'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Calendar, Search, MapPin, CheckCircle2, HeartHandshake } from 'lucide-react';
import CampCard from '../components/CampCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { campService } from '../services/campService';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { useNavigate, useSearchParams } from 'react-router-dom';

export default function DonationCamps() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const sharedCampId = searchParams.get('campId') || '';

  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [userRegistrations, setUserRegistrations] = useState([]);

  const fetchCamps = async () => {
    setLoading(true);
    setFetchError('');
    try {
      const res = await campService.getCamps({ city: cityFilter || undefined });
      if (res.success) setCamps(res.camps || []);

      if (isLoggedIn) {
        const myRegs = await campService.getMyCampRegistrations();
        if (myRegs.success) {
          const registeredIds = (myRegs.registrations || []).map(r => r.campId?._id || r.campId);
          setUserRegistrations(registeredIds);
        }
      } else {
        setUserRegistrations([]);
      }
    } catch (err) {
      console.error('Error fetching camps:', err);
      setFetchError(err.response?.data?.message || 'Unable to load donation camps right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCamps();
  }, [isLoggedIn]);

  const handleRegister = async (camp) => {
    if (!isLoggedIn) {
      toast.error('Please log in to register for donation camps.');
      navigate('/login');
      return;
    }

    try {
      const res = await campService.registerForCamp(camp._id);
      if (res.success) {
        toast.success(`You are confirmed for ${camp.campName}!`);
        setUserRegistrations(prev => [...prev, camp._id]);
        fetchCamps();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not register for camp.');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCamps();
  };

  const displayedCamps = sharedCampId
    ? camps.filter((c) => c._id === sharedCampId)
    : camps;

  const visibleCamps =
    sharedCampId && displayedCamps.length > 0 ? displayedCamps : camps;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-brand-red p-8 sm:p-10 rounded-2xl text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
            Community Drives
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold">
            Blood Donation Camps
          </h1>
          <p className="text-xs sm:text-sm text-slate-200">
            Join local blood donation camps organized with verified hospitals and welfare societies. 15 minutes of your time creates a lifetime of smiles for patients.
          </p>
        </div>
      </div>

      {/* Search Filter */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3"
      >
        <div className="relative flex-1 w-full">
          <MapPin className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter camps by city (e.g. Nagercoil, Marthandam, Eathamozhi)..."
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-full sm:w-auto px-7 py-3 rounded-xl bg-brand-red text-white text-xs font-bold hover:bg-red-700 transition-all shadow-xs"
        >
          Find Camps
        </button>
      </form>

      {fetchError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-2xl px-5 py-3 text-xs font-semibold flex items-center justify-between gap-2">
          <span>{fetchError}</span>
          <button type="button" onClick={fetchCamps} className="underline font-bold">
            Retry
          </button>
        </div>
      )}

      {/* Shared Camp Banner */}
      {sharedCampId && (
        <div className="bg-red-50 border border-red-200 rounded-2xl px-5 py-3 flex items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-slate-800">
            {displayedCamps.length > 0
              ? 'Showing shared donation camp'
              : 'Shared donation camp could not be found in active drives — showing all upcoming camps.'}
          </span>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-brand-red font-bold hover:bg-red-100 transition-colors"
          >
            Show All Camps
          </button>
        </div>
      )}

      {/* Camps Grid */}
      {loading ? (
        <LoadingSkeleton count={6} />
      ) : visibleCamps.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-xs space-y-2">
          <Calendar className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">
            No Upcoming Camps Found
          </h3>
          <p className="text-xs text-slate-500">
            There are currently no camps listed in this location. Please check back soon or search another city.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleCamps.map((camp) => (
            <CampCard
              key={camp._id}
              camp={camp}
              onRegister={handleRegister}
              isRegistered={userRegistrations.includes(camp._id)}
              isHighlighted={Boolean(sharedCampId) && camp._id === sharedCampId}
            />
          ))}
        </div>
      )}

    </div>
  );
}

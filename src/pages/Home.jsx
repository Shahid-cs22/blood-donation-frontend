import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  Droplet,
  HeartHandshake,
  LifeBuoy,
  Mail,
  MapPin,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';
import toast from 'react-hot-toast';
import BloodGroupMatrix from '../components/BloodGroupMatrix';
import BloodRequestCard from '../components/BloodRequestCard';
import CampCard from '../components/CampCard';
import { useAuth } from '../context/AuthContext';
import { bloodRequestService } from '../services/bloodRequestService';
import { campService } from '../services/campService';
import { contactService } from '../services/contactService';

const faqs = [
  {
    q: 'Who can register as a donor?',
    a: 'Adults who are healthy and meet local blood-bank eligibility criteria can register. A licensed blood bank or clinician will confirm your eligibility before donation.'
  },
  {
    q: 'Will my phone number be visible to everyone?',
    a: 'No. Donor contact details are kept private. A person can send a contact request, and the donor decides whether to accept it.'
  },
  {
    q: 'Does Blood Hero store or supply blood?',
    a: 'No. Blood Hero is a volunteer coordination platform. Blood collection, compatibility testing, eligibility, and transfusions are handled by licensed medical professionals.'
  },
  {
    q: 'How do I post an urgent request?',
    a: 'Create an account, verify your email, and use Request Blood to share the blood type, hospital, location, and date needed. Keep a hospital blood bank involved throughout.'
  }
];

export default function Home() {
  const { isLoggedIn, isDonor } = useAuth();
  const navigate = useNavigate();
  const [urgentRequests, setUrgentRequests] = useState([]);
  const [upcomingCamps, setUpcomingCamps] = useState([]);
  const [registeredCampIds, setRegisteredCampIds] = useState([]);
  const [feedsLoading, setFeedsLoading] = useState(true);
  const [requestsUnavailable, setRequestsUnavailable] = useState(false);
  const [campsUnavailable, setCampsUnavailable] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submittingContact, setSubmittingContact] = useState(false);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      const [requestsResult, campsResult] = await Promise.allSettled([
        bloodRequestService.getAllRequests({ limit: 3, priority: 'Critical' }),
        campService.getCamps({ limit: 3 })
      ]);

      if (!active) return;
      const requestsOk = requestsResult.status === 'fulfilled' && requestsResult.value?.success;
      const campsOk = campsResult.status === 'fulfilled' && campsResult.value?.success;
      if (requestsOk) setUrgentRequests(requestsResult.value.requests || []);
      if (campsOk) setUpcomingCamps(campsResult.value.camps || []);
      setRequestsUnavailable(!requestsOk);
      setCampsUnavailable(!campsOk);
      setFeedsLoading(false);
    };

    loadHomeData();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    if (!isLoggedIn) {
      setRegisteredCampIds([]);
      return undefined;
    }
    campService
      .getMyCampRegistrations()
      .then((res) => {
        if (active && res.success) {
          setRegisteredCampIds((res.registrations || []).map((r) => r.campId?._id || r.campId));
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, [isLoggedIn]);

  const handleCampRegister = async (camp) => {
    if (!isLoggedIn) {
      toast.error('Sign in to register for a donation drive.');
      navigate('/login');
      return;
    }

    try {
      const result = await campService.registerForCamp(camp._id);
      if (result.success) {
        toast.success(`You’re registered for ${camp.campName}.`);
        setRegisteredCampIds((prev) => (prev.includes(camp._id) ? prev : [...prev, camp._id]));
        const refreshed = await campService.getCamps({ limit: 3 });
        if (refreshed.success) setUpcomingCamps(refreshed.camps || []);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not register. Please try again.');
    }
  };

  const handleContactSubmit = async (event) => {
    event.preventDefault();
    setSubmittingContact(true);
    try {
      const result = await contactService.submitInquiry(contactForm);
      if (result.success) {
        toast.success(result.message || 'Thanks. Your message has been received.');
        setContactForm({ name: '', email: '', phone: '', subject: '', message: '' });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not send your message. Please try again.');
    } finally {
      setSubmittingContact(false);
    }
  };

  return (
    <div className="pb-24">
      <section className="home-hero relative overflow-hidden px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 lg:pt-20 pb-14 sm:pb-20">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="home-glow home-glow-one" />
          <div className="home-glow home-glow-two" />
          <div className="home-grid" />
        </div>
        <div className="relative max-w-7xl mx-auto grid gap-12 lg:grid-cols-[1.08fr_0.92fr] items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.13em] text-brand-red shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Voluntary donor network · South Tamil Nadu
            </div>

            <h1 className="mt-6 text-[2.55rem] sm:text-6xl lg:text-[4.25rem] font-extrabold leading-[1.04] tracking-[-0.055em] text-slate-950">
              The right donor,
              <span className="block text-brand-red">closer than you think.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base sm:text-lg leading-8 text-slate-600">
              Find voluntary blood donors, share an urgent request, or join a local donation drive. Blood Hero helps people coordinate quickly and respectfully.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link to="/requests/create" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-red px-6 py-4 text-sm font-bold text-white shadow-brand-glow transition hover:-translate-y-0.5 hover:bg-red-800">
                <LifeBuoy className="w-4 h-4" /> I need blood <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/donors" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-bold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50">
                <Search className="w-4 h-4 text-brand-red" /> Find a donor
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-600" /> Donor contact stays private</span>
              <span className="inline-flex items-center gap-2"><HeartHandshake className="w-4 h-4 text-brand-red" /> Community-led, voluntary</span>
            </div>
          </div>

          <div className="relative lg:pl-6">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-rose-100 via-transparent to-emerald-100/80 blur-2xl" />
            <div className="relative rounded-[2rem] border border-white/90 bg-white/95 p-5 sm:p-7 shadow-[0_32px_90px_rgba(24,35,34,0.13)] backdrop-blur">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.17em] font-bold text-slate-400">Choose your next step</span>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">Help starts here.</h2>
                </div>
                <span className="w-11 h-11 rounded-2xl bg-rose-50 text-brand-red flex items-center justify-center"><Droplet className="w-5 h-5 fill-current" /></span>
              </div>

              <div className="mt-6 space-y-3">
                <Link to="/requests/create" className="group flex items-center gap-4 rounded-2xl border border-rose-100 bg-rose-50/60 p-4 transition hover:border-rose-200 hover:bg-rose-50">
                  <span className="w-11 h-11 rounded-xl bg-brand-red text-white flex items-center justify-center shadow-sm"><Activity className="w-5 h-5" /></span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-slate-900">Post an urgent request</span><span className="mt-1 block text-xs text-slate-500">Share the details with nearby volunteers.</span></span>
                  <ArrowRight className="w-4 h-4 text-brand-red transition group-hover:translate-x-1" />
                </Link>
                <Link to="/donors" className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:bg-slate-50">
                  <span className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center"><Search className="w-5 h-5" /></span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-slate-900">Search the donor directory</span><span className="mt-1 block text-xs text-slate-500">Filter by blood group and location.</span></span>
                  <ArrowRight className="w-4 h-4 text-slate-400 transition group-hover:translate-x-1" />
                </Link>
                {!isDonor && (
                  <Link to="/donor/register" className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:bg-slate-50">
                    <span className="w-11 h-11 rounded-xl bg-emerald-700 text-white flex items-center justify-center"><HeartHandshake className="w-5 h-5" /></span>
                    <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-slate-900">Become a volunteer donor</span><span className="mt-1 block text-xs text-slate-500">Create a profile and choose when you’re available.</span></span>
                    <ArrowRight className="w-4 h-4 text-slate-400 transition group-hover:translate-x-1" />
                  </Link>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-xs">
                <span className="flex items-center gap-2 font-semibold text-slate-600"><MapPin className="w-3.5 h-3.5 text-brand-red" /> Nagercoil &amp; Kanyakumari</span>
                <span className="font-bold text-slate-400">Tamil Nadu</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-2">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: ShieldCheck, title: 'Privacy by choice', copy: 'Donors decide whether to accept a contact request.' },
            { icon: Users, title: 'Volunteer network', copy: 'People coordinate directly with local hospitals.' },
            { icon: Clock3, title: 'Act with clarity', copy: 'Share the blood type, location, and time needed.' }
          ].map(({ icon: Icon, title, copy }) => (
            <div key={title} className="flex gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-sm">
              <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0"><Icon className="w-5 h-5" /></span>
              <div><h2 className="text-sm font-bold text-slate-900">{title}</h2><p className="mt-1 text-xs leading-5 text-slate-500">{copy}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20">
        <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] items-start">
          <div className="lg:sticky lg:top-28">
            <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-brand-red"><Activity className="w-3.5 h-3.5" /> Community feed</span>
            <h2 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">Urgent requests</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">See the critical requests currently shared with the community. Contact a hospital blood bank as well; this platform coordinates volunteers and does not supply blood.</p>
            <Link to="/requests" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-red hover:text-red-800">Browse all requests <ArrowRight className="w-4 h-4" /></Link>
          </div>

          <div>
            {feedsLoading ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading current requests…</div>
            ) : requestsUnavailable ? (
              <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
                <p className="text-sm font-bold text-amber-950">Live requests could not be loaded.</p>
                <p className="mt-1 text-xs leading-5 text-amber-900/80">You can still open the requests directory or try again in a moment.</p>
                <Link to="/requests" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-800 shadow-sm">Open requests <ArrowRight className="w-3.5 h-3.5" /></Link>
              </div>
            ) : urgentRequests.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10">
                <span className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center"><Check className="w-6 h-6" /></span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">No critical requests right now</h3>
                <p className="mt-2 text-sm text-slate-500">Browse all open requests or register as a donor so the community can reach you when you’re available.</p>
                <Link to="/donors" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-red">Browse donors <ArrowRight className="w-4 h-4" /></Link>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {urgentRequests.slice(0, 3).map((request) => <BloodRequestCard key={request._id} request={request} />)}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="rounded-[2rem] bg-slate-900 p-6 sm:p-10 lg:p-12 text-white overflow-hidden relative">
          <div className="absolute -right-20 -top-28 w-80 h-80 rounded-full border border-white/10" />
          <div className="absolute right-2 top-1/2 w-52 h-52 -translate-y-1/2 rounded-full border border-white/10" />
          <div className="relative grid gap-8 lg:grid-cols-[0.8fr_1.2fr] items-center">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-rose-300">Simple, human, local</span>
              <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">One connection can make a difference.</h2>
              <p className="mt-3 text-sm leading-7 text-slate-300">Here’s how the community coordinates while keeping donor choice at the center.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ['01', 'Share a need', 'Post the blood group, hospital, and date needed.'],
                ['02', 'Find a match', 'Search nearby volunteers and send a contact request.'],
                ['03', 'Coordinate safely', 'The donor chooses whether to respond. The hospital leads care.']
              ].map(([number, title, copy]) => (
                <article key={number} className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 sm:p-5">
                  <span className="text-xs font-extrabold text-rose-300">{number}</span>
                  <h3 className="mt-5 text-sm font-bold">{title}</h3>
                  <p className="mt-2 text-xs leading-5 text-slate-300">{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-[10px] uppercase tracking-[0.16em] font-bold text-slate-400">Meet nearby</span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Upcoming donation drives</h2>
            <p className="mt-2 text-sm text-slate-500">Community events listed by organizers.</p>
          </div>
          <Link to="/camps" className="inline-flex items-center gap-2 text-sm font-bold text-brand-red">View all drives <ArrowRight className="w-4 h-4" /></Link>
        </div>
        {feedsLoading ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading donation drives…</div>
        ) : campsUnavailable ? (
          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">The events feed is unavailable right now. <Link to="/camps" className="font-bold underline">Open all drives</Link>.</div>
        ) : upcomingCamps.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-sm text-slate-500">No upcoming drives are listed yet. Check back soon.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {upcomingCamps.slice(0, 3).map((camp) => (
              <CampCard
                key={camp._id}
                camp={camp}
                onRegister={handleCampRegister}
                isRegistered={registeredCampIds.includes(camp._id)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="mb-6 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-800"><Sparkles className="w-3.5 h-3.5" /> Learn before you donate</span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">Blood group compatibility</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">This guide is informational only. A hospital must confirm blood type and cross-match before transfusion.</p>
        </div>
        <BloodGroupMatrix />
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <span className="text-[10px] uppercase tracking-[0.16em] font-bold text-slate-400">Questions &amp; answers</span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Good to know</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">The platform supports coordination. Donation eligibility and transfusion decisions belong to medical professionals.</p>
          <Link to="/donor/register" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-red">Learn about donating <ArrowDownRight className="w-4 h-4" /></Link>
        </div>
        <div className="divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white px-5 sm:px-7">
          {faqs.map((faq, index) => (
            <div key={faq.q} className="py-4">
              <button type="button" className="flex w-full items-center justify-between gap-4 text-left" aria-expanded={openFaq === index} aria-controls={`home-faq-${index}`} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>
                <span className="text-sm font-bold text-slate-900">{faq.q}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${openFaq === index ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === index && <p id={`home-faq-${index}`} className="mt-3 pr-8 text-sm leading-6 text-slate-600">{faq.a}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] rounded-[2rem] border border-slate-200 bg-white p-6 sm:p-9 lg:p-10 shadow-sm">
          <div className="flex flex-col justify-between gap-8">
            <div>
              <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-red"><Mail className="w-3.5 h-3.5" /> Get in touch</span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">We’re here to help.</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">Send a question or share feedback with the Blood Hero team.</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-bold text-slate-800">Need blood immediately?</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">Contact the hospital blood bank directly while your request is being coordinated.</p>
              <Link to="/requests/create" className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-brand-red">Create a request <ArrowRight className="w-3.5 h-3.5" /></Link>
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-700">Name<input required maxLength={100} value={contactForm.name} onChange={(event) => setContactForm({ ...contactForm, name: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none" placeholder="Your name" /></label>
            <label className="text-xs font-bold text-slate-700">Email<input required type="email" maxLength={254} value={contactForm.email} onChange={(event) => setContactForm({ ...contactForm, email: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none" placeholder="you@example.com" /></label>
            <label className="text-xs font-bold text-slate-700">Phone <span className="font-normal text-slate-400">(optional)</span><input type="tel" maxLength={30} value={contactForm.phone} onChange={(event) => setContactForm({ ...contactForm, phone: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none" placeholder="Phone number" /></label>
            <label className="text-xs font-bold text-slate-700">Subject<input required maxLength={120} value={contactForm.subject} onChange={(event) => setContactForm({ ...contactForm, subject: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none" placeholder="How can we help?" /></label>
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">Message<textarea required maxLength={3000} rows={4} value={contactForm.message} onChange={(event) => setContactForm({ ...contactForm, message: event.target.value })} className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none" placeholder="Write your message…" /></label>
            <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-[11px] text-slate-400">Please don’t include private medical records.</span>
              <button disabled={submittingContact} type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-xs font-bold text-white transition hover:bg-red-800 disabled:opacity-50">
                {submittingContact ? 'Sending…' : 'Send message'} <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="rounded-2xl border border-slate-200 bg-white/70 px-5 py-4 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <p className="text-xs leading-5 text-slate-500">Blood Hero is a voluntary coordination platform. Always follow your hospital’s instructions and verify compatibility before transfusion.</p>
          {isLoggedIn && <Link to="/dashboard" className="shrink-0 inline-flex items-center gap-2 text-xs font-bold text-brand-red">Open your dashboard <ArrowRight className="w-3.5 h-3.5" /></Link>}
        </div>
      </section>
    </div>
  );
}

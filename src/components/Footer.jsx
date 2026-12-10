import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Droplet, HeartHandshake, MapPin, PhoneCall, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer border-t pt-12 pb-28 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1fr]">
          <div className="space-y-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="site-logo-mark w-11 h-11 rounded-2xl flex items-center justify-center">
                <Droplet className="w-6 h-6 fill-white" />
              </span>
              <span className="footer-brand-name text-2xl font-extrabold tracking-tight">
                Blood<span className="text-rose-400">Hero</span>
              </span>
            </Link>
            <p className="footer-muted text-sm leading-7 max-w-sm">
              A community platform that helps people find voluntary blood donors and coordinate local donation drives.
            </p>
            <div className="footer-card inline-flex items-center gap-3 rounded-2xl border px-4 py-3">
              <span className="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-300 flex items-center justify-center">
                <PhoneCall className="w-4 h-4" />
              </span>
              <span>
                <span className="block text-[10px] uppercase tracking-[0.14em] font-bold text-rose-300">Emergency helpline</span>
                <a className="text-sm font-bold text-white hover:text-rose-200" href="tel:+919444012345">+91 94440 12345</a>
              </span>
            </div>
          </div>

          <nav aria-label="Explore Blood Hero">
            <h2 className="text-xs uppercase tracking-[0.16em] font-bold mb-4">Explore</h2>
            <ul className="space-y-3 text-sm footer-muted">
              <li><Link className="footer-link transition-colors" to="/donors">Find donors</Link></li>
              <li><Link className="footer-link transition-colors" to="/requests">Blood requests</Link></li>
              <li><Link className="footer-link transition-colors" to="/camps">Donation camps</Link></li>
            </ul>
          </nav>

          <nav aria-label="Get involved">
            <h2 className="text-xs uppercase tracking-[0.16em] font-bold mb-4">Get involved</h2>
            <ul className="space-y-3 text-sm footer-muted">
              <li><Link className="footer-link transition-colors" to="/donor/register">Become a donor</Link></li>
              <li><Link className="footer-link transition-colors" to="/requests/create">Request blood</Link></li>
              <li><Link className="footer-link transition-colors" to="/register">Create an account</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="text-xs uppercase tracking-[0.16em] font-bold mb-4">Our commitment</h2>
            <div className="flex gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
              <p className="footer-muted text-sm leading-6">Donor contact details stay private until a donor accepts a contact request.</p>
            </div>
            <a
              className="footer-link mt-5 inline-flex items-center gap-2 text-sm font-semibold transition-colors"
              href="https://masjid-ety.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <HeartHandshake className="w-4 h-4 text-rose-300" />
              Rahmanya Ilaingar Mandram
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <p className="footer-muted mt-2 flex items-center gap-1.5 text-xs">
              <MapPin className="w-3.5 h-3.5" /> Nagercoil &amp; Kanyakumari
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-5 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <p className="footer-muted text-xs">© {new Date().getFullYear()} Blood Hero. A voluntary coordination network.</p>
          <p className="footer-muted text-xs max-w-xl sm:text-right">
            Blood Hero does not store or supply blood. Confirm eligibility, cross-matching, and all transfusion decisions with licensed medical professionals.
          </p>
        </div>
      </div>
    </footer>
  );
}

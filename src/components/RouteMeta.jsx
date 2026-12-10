import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://bloodhero-nagercoil.vercel.app';
const DEFAULT_META = {
  title: 'Blood Hero - Voluntary Blood Donors & Emergency Requests | Nagercoil & Kanyakumari',
  description:
    'Find verified voluntary blood donors (A+, A-, A1+, B+, B-, AB+, AB-, O+, O-), post urgent blood requests, and join community blood donation camps in Nagercoil & Kanyakumari.'
};

const ROUTE_META = {
  '/': DEFAULT_META,
  '/donors': {
    title: 'Find Blood Donors Near You | Blood Hero Nagercoil',
    description:
      'Search verified voluntary blood donors by blood group (including A1+, O-, B+, O+) and location across Nagercoil and Kanyakumari.'
  },
  '/requests': {
    title: 'Urgent Blood Donation Requests | Blood Hero Nagercoil',
    description:
      'View live emergency blood requests, filter by urgency and blood group, and share requests with nearby donors.'
  },
  '/requests/create': {
    title: 'Post an Urgent Blood Request | Blood Hero',
    description:
      'Submit a verified patient blood request and automatically alert compatible donors nearby.'
  },
  '/camps': {
    title: 'Blood Donation Camps | Blood Hero Nagercoil',
    description:
      'Discover and register for upcoming community blood donation camps in Nagercoil and Kanyakumari.'
  },
  '/donor/register': {
    title: 'Register as a Voluntary Blood Donor | Blood Hero',
    description:
      'Join the Blood Hero voluntary donor network and help save lives in emergencies.'
  },
  '/login': {
    title: 'Log In | Blood Hero',
    description: 'Sign in to manage your donor profile, donations, and blood requests.'
  },
  '/register': {
    title: 'Create an Account | Blood Hero',
    description: 'Register on Blood Hero with email OTP verification to donate or request blood.'
  },
  '/verify-otp': {
    title: 'Verify Your Email | Blood Hero',
    description: 'Enter your 6-digit verification code to activate your Blood Hero account.'
  },
  '/forgot-password': {
    title: 'Forgot Password | Blood Hero',
    description: 'Request a 6-digit password reset code and set a new password securely.'
  },
  '/reset-password': {
    title: 'Reset Password | Blood Hero',
    description: 'Verify your 6-digit reset code and update your Blood Hero password.'
  },
  '/dashboard': {
    title: 'My Dashboard | Blood Hero',
    description: 'Manage your donor availability, scheduled donations, and blood requests.'
  },
  '/admin': {
    title: 'Admin Console | Blood Hero',
    description: 'Manage donors, emergency blood requests, camps, and directory imports.'
  }
};

const upsertMeta = (selector, attrName, attrValue, content) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

export default function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = ROUTE_META[pathname] || DEFAULT_META;
    const canonicalUrl = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;

    document.title = meta.title;
    upsertMeta('meta[name="description"]', 'name', 'description', meta.description);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
    upsertMeta('meta[name="twitter:url"]', 'name', 'twitter:url', canonicalUrl);

    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', canonicalUrl);
    }
  }, [pathname]);

  return null;
}

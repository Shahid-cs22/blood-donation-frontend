const SESSION_KEYS = ['token', 'user', 'donorProfile'];
const REMEMBERED_EMAIL_KEY = 'rememberedEmail';

/**
 * Reads the active auth token from persistent (localStorage) or tab-session storage.
 */
export const getAuthToken = () =>
  localStorage.getItem('token') || sessionStorage.getItem('token') || null;

/**
 * Returns true if the current session is persisted in localStorage.
 */
export const isPersistentSession = () => Boolean(localStorage.getItem('token'));

/**
 * Safely parses stored JSON from localStorage first, then sessionStorage.
 */
export const getStoredAuthJson = (key) => {
  for (const store of [localStorage, sessionStorage]) {
    const raw = store.getItem(key);
    if (!raw) continue;
    try {
      return JSON.parse(raw);
    } catch {
      store.removeItem(key);
    }
  }
  return null;
};

/**
 * Writes auth user/token/donor data to localStorage (persistent) or sessionStorage.
 */
export const saveAuthSession = ({ token, user, donorProfile, persistent = true }) => {
  const target = persistent ? localStorage : sessionStorage;
  const other = persistent ? sessionStorage : localStorage;

  SESSION_KEYS.forEach((key) => other.removeItem(key));

  if (token) target.setItem('token', token);
  if (user) target.setItem('user', JSON.stringify(user));
  if (donorProfile) {
    target.setItem('donorProfile', JSON.stringify(donorProfile));
  } else {
    target.removeItem('donorProfile');
  }
};

/**
 * Updates user and donorProfile inside whichever storage holds the current session.
 */
export const updateStoredAuthUser = (userData, donorData) => {
  const target = isPersistentSession() ? localStorage : sessionStorage;
  target.setItem('user', JSON.stringify(userData));
  if (donorData) {
    target.setItem('donorProfile', JSON.stringify(donorData));
  } else {
    target.removeItem('donorProfile');
  }
};

/**
 * Updates only donorProfile inside the active session storage.
 */
export const updateStoredDonorProfile = (donor) => {
  const target = isPersistentSession() ? localStorage : sessionStorage;
  if (donor) {
    target.setItem('donorProfile', JSON.stringify(donor));
  } else {
    target.removeItem('donorProfile');
  }
};

/**
 * Clears session keys across both localStorage and sessionStorage.
 */
export const clearAuthSession = () => {
  SESSION_KEYS.forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
};

export const getRememberedEmail = () => localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';

export const setRememberedEmail = (email) => {
  const cleaned = String(email || '').trim();
  if (cleaned) {
    localStorage.setItem(REMEMBERED_EMAIL_KEY, cleaned);
  } else {
    localStorage.removeItem(REMEMBERED_EMAIL_KEY);
  }
};

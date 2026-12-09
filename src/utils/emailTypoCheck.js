const DOMAIN_CORRECTIONS = {
  'gail.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'hotmal.com': 'hotmail.com',
  'outlok.com': 'outlook.com'
};

/**
 * Return a suggested email address when a common domain typo is detected, or null otherwise.
 */
export function suggestEmailCorrection(email) {
  const cleaned = String(email || '').trim();
  const atIndex = cleaned.lastIndexOf('@');
  if (atIndex <= 0) return null;

  const localPart = cleaned.slice(0, atIndex);
  const domainPart = cleaned.slice(atIndex + 1).toLowerCase();
  const correctedDomain = DOMAIN_CORRECTIONS[domainPart];

  if (!correctedDomain) return null;
  return `${localPart}@${correctedDomain}`;
}

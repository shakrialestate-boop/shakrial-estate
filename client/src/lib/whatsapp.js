/**
 * wa.me needs the international number without "+" or leading zeros. Admins often type
 * the local form, so Pakistani numbers are converted:
 * "0300 1234567" / "300-1234567" / "+92 300 1234567" / "0092..." → "923001234567".
 */
export function whatsappDigits(number) {
  let digits = String(number ?? '').replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2); // 0092... international prefix
  if (/^03\d{9}$/.test(digits)) return `92${digits.slice(1)}`; // 03XX XXXXXXX local mobile
  if (/^3\d{9}$/.test(digits)) return `92${digits}`; // 3XX XXXXXXX without the 0
  if (/^920\d{10}$/.test(digits)) return `92${digits.slice(3)}`; // +92 (0)3XX...
  return digits;
}

/** Returns a wa.me link, or null when no number is set (callers then hide the control). */
export function whatsappUrl(number, message = '') {
  const digits = whatsappDigits(number);
  if (!digits) return null;
  return message ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : `https://wa.me/${digits}`;
}

/** Builds "Intro\nLabel: value" lines and skips empty values. */
export function composeMessage(intro, fields = {}) {
  const lines = Object.entries(fields)
    .filter(([, value]) => String(value ?? '').trim())
    .map(([label, value]) => `${label}: ${String(value).trim()}`);
  return [intro, ...lines].join('\n');
}

export const messages = {
  general: 'Hello, I would like to know more about your properties.',
  siteVisit: 'Hello, I would like to book a site visit.',
  society: (name, link) => composeMessage(`Hello, I am interested in property in ${name}. Please share the details.`, { Link: link }),
  project: (name, link) => composeMessage(`Hello, please share the price or payment plan for ${name}.`, { Link: link }),
  property: ({ title, ref }, link) => composeMessage('Hello, I am interested in this property.', { Property: title, ID: ref, Link: link }),
};

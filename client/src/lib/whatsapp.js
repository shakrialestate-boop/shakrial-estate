/** Returns a wa.me link, or null when no number is set (callers then hide the control). */
export function whatsappUrl(number, message = '') {
  const digits = String(number ?? '').replace(/\D/g, '');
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
  project: (name, link) => composeMessage(`Hello, please share the price or payment plan for ${name}.`, { Link: link }),
  property: ({ title, ref }, link) => composeMessage('Hello, I am interested in this property.', { Property: title, ID: ref, Link: link }),
};

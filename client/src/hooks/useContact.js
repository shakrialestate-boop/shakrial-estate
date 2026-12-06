import { useSite } from '../data/SiteData.jsx';
import { telUrl } from '../lib/links.js';
import { whatsappUrl } from '../lib/whatsapp.js';

/** WhatsApp and phone links from admin settings. Missing details give null, so buttons hide. */
export function useContact() {
  const { settings } = useSite();
  const phone = settings.phones?.find(Boolean) ?? '';
  return {
    phone,
    call: telUrl(phone),
    hasWhatsapp: Boolean(settings.whatsappNumber),
    wa: (message) => whatsappUrl(settings.whatsappNumber, message),
  };
}

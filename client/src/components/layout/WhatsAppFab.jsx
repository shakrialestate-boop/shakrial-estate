import { MessageCircle } from 'lucide-react';
import Icon from '../ui/Icon.jsx';
import { useContact } from '../../hooks/useContact.js';
import { messages } from '../../lib/whatsapp.js';
import { cx } from '../../lib/cx.js';

/** Floating WhatsApp button, bottom left. The bottom right is the chat assistant. */
export default function WhatsAppFab({ message = messages.general, desktopOnly = false }) {
  const url = useContact().wa(message);
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className={cx(
        'above-actionbar fab-safe fixed bottom-6 left-6 z-fab size-fab items-center justify-center rounded-pill bg-whatsapp text-white shadow-float',
        desktopOnly ? 'hidden lg:flex' : 'flex',
      )}
    >
      <Icon as={MessageCircle} large />
    </a>
  );
}

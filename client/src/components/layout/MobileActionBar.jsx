import { useEffect } from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import Button from '../ui/Button.jsx';

/** Fixed Call and WhatsApp buttons below lg. A missing link hides its button. */
export default function MobileActionBar({ callUrl, chatUrl }) {
  const show = Boolean(callUrl || chatUrl);
  useEffect(() => {
    if (!show) return undefined;
    document.body.classList.add('has-actionbar');
    return () => document.body.classList.remove('has-actionbar');
  }, [show]);
  if (!show) return null;

  return (
    <div className="pb-safe fixed inset-x-0 bottom-0 z-actionbar h-actionbar border-t bg-white shadow-float lg:hidden">
      <div className="container-page flex h-full items-center gap-3">
        {callUrl && <Button href={callUrl} variant="outline" icon={Phone} className="flex-1">Call</Button>}
        {chatUrl && <Button href={chatUrl} variant="whatsapp" icon={MessageCircle} className="flex-1">WhatsApp</Button>}
      </div>
    </div>
  );
}

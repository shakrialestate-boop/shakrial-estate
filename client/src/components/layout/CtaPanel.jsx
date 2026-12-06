import { Calendar, MessageCircle, Phone } from 'lucide-react';
import Section from '../ui/Section.jsx';
import Button from '../ui/Button.jsx';
import BannerCard from '../cards/BannerCard.jsx';
import { contact } from '../../data/content.js';
import { useContact } from '../../hooks/useContact.js';
import { messages } from '../../lib/whatsapp.js';

/** Closing contact strip, same outlined banner as the other page strips. Hidden when there is no phone or WhatsApp number. */
export default function CtaPanel() {
  const { call, wa } = useContact();
  const chat = wa(messages.general);
  const visit = wa(messages.siteVisit);
  if (!call && !chat) return null;

  return (
    <Section>
      <BannerCard
        title={contact.title}
        text={contact.text}
        action={
          <div className="flex flex-wrap gap-3">
            {call && <Button size="sm" href={call} icon={Phone}>Call</Button>}
            {chat && <Button size="sm" variant="outline" href={chat} icon={MessageCircle}>WhatsApp</Button>}
            {visit && <Button size="sm" variant="outline" href={visit} icon={Calendar}>Book a Site Visit</Button>}
          </div>
        }
      />
    </Section>
  );
}

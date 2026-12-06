import { Calendar, MessageCircle, Phone } from 'lucide-react';
import Section from '../ui/Section.jsx';
import Button from '../ui/Button.jsx';
import { contact } from '../../data/content.js';
import { useContact } from '../../hooks/useContact.js';
import { messages } from '../../lib/whatsapp.js';

/** Navy closing panel. Hidden entirely when there is no phone or WhatsApp number. */
export default function CtaPanel() {
  const { call, wa } = useContact();
  const chat = wa(messages.general);
  const visit = wa(messages.siteVisit);
  if (!call && !chat) return null;

  return (
    <Section>
      <div className="on-dark flex flex-col items-center gap-8 rounded-panel bg-navy p-panel text-center text-white">
        <h2 className="text-h2">{contact.title}</h2>
        <div className="flex flex-wrap justify-center gap-3">
          {call && <Button variant="light" href={call} icon={Phone}>Call</Button>}
          {chat && <Button variant="glass" href={chat} icon={MessageCircle}>WhatsApp</Button>}
          {visit && <Button variant="glass" href={visit} icon={Calendar}>Book a Site Visit</Button>}
        </div>
      </div>
    </Section>
  );
}

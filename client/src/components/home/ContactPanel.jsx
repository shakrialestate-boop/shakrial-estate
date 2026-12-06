import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Button from '../ui/Button.jsx';
import Field from '../ui/Field.jsx';
import Section from '../ui/Section.jsx';
import BlurImage from '../ui/BlurImage.jsx';
import { contact, homePhotos } from '../../data/content.js';
import { useContact } from '../../hooks/useContact.js';
import { composeMessage, messages } from '../../lib/whatsapp.js';

/** Nothing is stored: submitting opens WhatsApp with the message filled in. */
function EnquiryForm({ submitLabel, intro, fields, wa }) {
  const [values, setValues] = useState({ name: '', phone: '' });
  const [errors, setErrors] = useState({});

  const bind = (key) => ({
    name: key,
    value: values[key],
    error: errors[key],
    onChange: (event) => setValues((current) => ({ ...current, [key]: event.target.value })),
  });

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!values.name.trim()) next.name = 'Please enter your name.';
    if (values.phone.replace(/\D/g, '').length < 7) next.phone = 'Please enter a valid phone number.';
    setErrors(next);
    if (Object.keys(next).length) return;
    const message = composeMessage(intro, { ...fields, Name: values.name, Phone: values.phone });
    window.open(wa(message), '_blank', 'noopener,noreferrer');
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="w-[80%] space-y-2 [&_label]:mb-1 [&_input]:h-[36px] [&_input]:px-4 [&_input]:text-small [&_input~p]:mt-1 [&_button]:min-h-[36px] [&_button]:px-2 [&_button]:text-small"
    >
      <Field label="Name" placeholder="Your name" autoComplete="name" {...bind('name')} />
      <Field label="Phone number" type="tel" placeholder="+92 ___ _______" autoComplete="tel" {...bind('phone')} />
      <Button
        type="submit"
        variant="accent"
        iconAfter={ArrowRight}
        className="!mt-3 mx-auto w-full !px-3 sm:w-auto sm:!px-5 [&_svg]:transition-transform [&:hover_svg]:-rotate-45"
      >
        {submitLabel}
      </Button>
    </form>
  );
}

/** copy: { title, text, submit }. intro and fields shape the WhatsApp message. Hidden form when no number is set. */
export default function ContactPanel({ copy = contact, intro = messages.general, fields }) {
  const { wa } = useContact();
  const chat = wa(intro);
  return (
    <Section
      id="contact"
      className="!py-0"
      containerClassName="!max-w-none !px-[max(20px,min(150px,calc((100vw_-_320px)_/_2)))]"
    >
      <div className="mb-[60px] grid overflow-hidden rounded-panel bg-surface lg:grid-cols-2">
        <div className="space-y-3 px-panel py-5 sm:pt-[70px] sm:pb-[70px]">
          <h2 className="max-w-measure-heading text-h2">{copy.title}</h2>
          <p className="max-w-measure text-muted">{copy.text}</p>
          {chat && <EnquiryForm submitLabel={copy.submit} intro={intro} fields={fields} wa={wa} />}
        </div>
        <div className="relative aspect-property lg:aspect-auto">
          <div className="absolute inset-0"><BlurImage src={homePhotos.evening.url} alt={homePhotos.evening.alt} className="size-full" /></div>
        </div>
      </div>
    </Section>
  );
}

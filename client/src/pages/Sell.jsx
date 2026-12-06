import { useId, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import PageHero from '../components/layout/PageHero.jsx';
import Section from '../components/ui/Section.jsx';
import Field from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';
import CtaPanel from '../components/layout/CtaPanel.jsx';
import { propertiesPage } from '../data/content.js';
import { useContact } from '../hooks/useContact.js';
import { typeLabels } from '../lib/listings.js';
import { composeMessage } from '../lib/whatsapp.js';
import { useTitle } from '../hooks/useTitle.js';

function Choice({ label, value, onChange, options }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-label text-muted">{label}</label>
      <select id={id} value={value} onChange={onChange} className="h-control w-full rounded-pill border border-border-strong bg-white px-6 text-body text-text">
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}

/** Nothing is stored: the details open in WhatsApp, ready to send. */
export default function Sell() {
  useTitle('Sell or Rent Out Your Property');
  const { wa } = useContact();
  const notesId = useId();
  const [values, setValues] = useState({ name: '', phone: '', purpose: 'Sell', type: 'house', city: '', size: '', price: '', notes: '' });
  const [errors, setErrors] = useState({});
  const set = (key) => (event) => setValues((v) => ({ ...v, [key]: event.target.value }));
  const { sell } = propertiesPage;

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!values.name.trim()) next.name = 'Please enter your name.';
    if (values.phone.replace(/\D/g, '').length < 7) next.phone = 'Please enter a valid phone number.';
    if (!values.city.trim()) next.city = 'Please enter the city or area.';
    setErrors(next);
    if (Object.keys(next).length) return;
    const message = composeMessage(`Hello, I would like to ${values.purpose.toLowerCase()} my property.`, {
      Name: values.name, Phone: values.phone, Type: typeLabels[values.type], Location: values.city,
      Size: values.size, 'Expected price': values.price, Details: values.notes,
    });
    window.open(wa(message), '_blank', 'noopener,noreferrer');
  };

  const enabled = Boolean(wa(''));

  return (
    <>
      <PageHero title={sell.title} text={sell.text} art="house" />
      <Section>
        {enabled ? (
          <form onSubmit={submit} noValidate className="grid gap-5 rounded-panel bg-surface p-panel md:grid-cols-2">
            <Field label="Your name" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />
            <Field label="Phone number" type="tel" autoComplete="tel" placeholder="+92 ___ _______" value={values.phone} onChange={set('phone')} error={errors.phone} />
            <Choice label="I want to" value={values.purpose} onChange={set('purpose')} options={[['Sell', 'Sell'], ['Rent out', 'Rent out']]} />
            <Choice label="Property type" value={values.type} onChange={set('type')} options={Object.entries(typeLabels)} />
            <Field label="City or area" value={values.city} onChange={set('city')} error={errors.city} />
            <Field label="Size (optional)" placeholder="e.g. 10 Marla" value={values.size} onChange={set('size')} />
            <Field label="Expected price (optional)" value={values.price} onChange={set('price')} />
            <div className="md:col-span-2">
              <label htmlFor={notesId} className="mb-2 block text-label text-muted">Other details (optional)</label>
              <textarea id={notesId} rows={4} value={values.notes} onChange={set('notes')}
                className="w-full rounded-multi border border-border-strong bg-white px-6 py-4 text-body text-text" />
            </div>
            <div className="space-y-3 md:col-span-2">
              <Button type="submit" variant="accent" icon={MessageCircle}>Send on WhatsApp</Button>
              <p className="text-small text-muted">This opens WhatsApp with your details ready to send. Nothing is saved on this website.</p>
            </div>
          </form>
        ) : (
          <p className="rounded-card bg-surface p-panel text-center">Contact details are being added. Please check back soon.</p>
        )}
      </Section>
      <CtaPanel />
    </>
  );
}

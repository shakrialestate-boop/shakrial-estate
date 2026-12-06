import PageHero from '../components/layout/PageHero.jsx';
import CtaPanel from '../components/layout/CtaPanel.jsx';
import Section from '../components/ui/Section.jsx';
import Icon from '../components/ui/Icon.jsx';
import { Plus } from 'lucide-react';
import { useSite } from '../data/SiteData.jsx';
import { useTitle } from '../hooks/useTitle.js';

export default function Faqs() {
  useTitle('FAQs');
  const { faqs } = useSite();
  return (
    <>
      <PageHero title="Frequently Asked Questions" art="city" />
      <Section>
        {faqs.length ? (
          <div className="mx-auto max-w-measure space-y-3">
            {faqs.map((faq) => (
              <details key={faq.id} className="group rounded-card bg-surface p-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-body font-medium">
                  {faq.question}
                  <Icon as={Plus} className="transition-transform group-open:rotate-45" />
                </summary>
                <p className="mt-3 whitespace-pre-line text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        ) : (
          <p className="text-muted">No questions have been added yet.</p>
        )}
      </Section>
      <CtaPanel />
    </>
  );
}

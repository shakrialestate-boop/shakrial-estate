import Section from '../ui/Section.jsx';
import BannerCard from '../cards/BannerCard.jsx';
import { useSite } from '../../data/SiteData.jsx';
import { safeUrl } from '../../lib/links.js';

export default function PartnersBanner() {
  const { partners } = useSite();
  if (!partners.length) return null;
  return (
    <Section>
      <BannerCard
        title="Our Partners"
        text="Builders and developers we work with."
        action={
          <ul className="flex flex-wrap gap-3">
            {partners.map((partner) => {
              const content = partner.logo?.url
                ? <img src={partner.logo.url} alt={partner.name} className="h-8 object-contain" />
                : partner.name;
              const url = safeUrl(partner.url);
              return (
                <li key={partner.id} className="flex min-h-control items-center rounded-pill bg-surface px-6 font-medium">
                  {url ? <a href={url} target="_blank" rel="noopener noreferrer">{content}</a> : content}
                </li>
              );
            })}
          </ul>
        }
      />
    </Section>
  );
}

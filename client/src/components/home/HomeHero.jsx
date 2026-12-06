import { HardHat } from 'lucide-react';
import StepCard from '../cards/StepCard.jsx';
import Section from '../ui/Section.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import { tones } from '../ui/IconChip.jsx';
import HeroCopy from './HeroCopy.jsx';
import BlurImage from '../ui/BlurImage.jsx';
import { buildSteps, homePhotos } from '../../data/content.js';

export default function HomeHero() {
  return (
    <>
      <div className="relative h-hero-home min-h-hero-home overflow-hidden bg-navy pt-header text-hero-brown md:pt-[100px]">
        <picture>
          <source media="(max-width: 767px)" srcSet="/images/hero-house-mobile.jpg" />
          <img src="/images/hero-house.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-bottom" />
        </picture>
        <div className="container-page relative flex justify-center pt-hero-copy md:pt-4 lg:pt-6">
          <HeroCopy />
        </div>
      </div>
      <Section aria-labelledby="build-steps">
        <SectionHeading id="build-steps" title="From foundation to finishing" eyebrow={{ text: 'How we build', tone: 'yellow', icon: HardHat }} />
        <div className="grid gap-grid lg:grid-cols-2">
          <ol className="grid content-start gap-grid">
            {buildSteps.map((item, index) => (
              <StepCard key={item.id} number={index + 1} title={item.title} text={item.text} tone={tones[index]} />
            ))}
          </ol>
          <div className="self-start overflow-hidden rounded-panel">
            <BlurImage src={homePhotos.stages.url} alt={homePhotos.stages.alt} className="aspect-property w-full" />
          </div>
        </div>
      </Section>
    </>
  );
}

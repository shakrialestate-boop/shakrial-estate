import HomeHero from '../components/home/HomeHero.jsx';
import FeaturedProperties from '../components/home/FeaturedProperties.jsx';
import ProjectsSection from '../components/home/ProjectsSection.jsx';
import CompletedProjectsHome from '../components/home/CompletedProjectsHome.jsx';
import SocietiesHome from '../components/home/SocietiesHome.jsx';
import WhyChooseUs from '../components/home/WhyChooseUs.jsx';
import ContactPanel from '../components/home/ContactPanel.jsx';
import { useTitle } from '../hooks/useTitle.js';

export default function Landing() {
  useTitle('');
  return (
    <>
      <HomeHero />
      <FeaturedProperties />
      <ProjectsSection />
      <SocietiesHome />
      <CompletedProjectsHome />
      <WhyChooseUs />
      <ContactPanel />
    </>
  );
}

import { Suspense, lazy } from 'react';
import { Navigate, Route, useParams } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import { SiteDataProvider } from './data/SiteData.jsx';
import Landing from './pages/Landing.jsx';
import Properties from './pages/Properties.jsx';
import PropertyDetail from './pages/PropertyDetail.jsx';
import Projects from './pages/Projects.jsx';
import Societies from './pages/Societies.jsx';
import PaymentPlans from './pages/PaymentPlans.jsx';
import Services from './pages/Services.jsx';
import About from './pages/About.jsx';
import Team from './pages/Team.jsx';
import Contact from './pages/Contact.jsx';
import Apply from './pages/Apply.jsx';
import Faqs from './pages/Faqs.jsx';
import Privacy from './pages/Privacy.jsx';
import NotFound from './pages/NotFound.jsx';

/** Projects no longer have their own page; old /projects/:slug links open that project on the Projects page. */
function OldProjectLink() {
  const { id } = useParams();
  return <Navigate replace to={`/projects?project=${encodeURIComponent(id)}`} />;
}

// The admin panel loads separately, so visitors never download it
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

/** Route tree, used by main.jsx with a data router (needed for view transitions). */
export const routes = (
  <>
    <Route path="admin/*" element={<Suspense fallback={<p className="p-8">Loading…</p>}><AdminApp /></Suspense>} />
    <Route element={<SiteDataProvider><Layout /></SiteDataProvider>}>
      <Route index element={<Landing />} />
      <Route path="properties" element={<Properties />} />
      <Route path="properties/:id" element={<PropertyDetail />} />
      <Route path="projects" element={<Projects />} />
      <Route path="projects/:id" element={<OldProjectLink />} />
      <Route path="societies" element={<Societies />} />
      <Route path="payment-plans" element={<PaymentPlans />} />
      <Route path="services" element={<Services />} />
      <Route path="about" element={<About />} />
      <Route path="team" element={<Team />} />
      <Route path="contact" element={<Contact />} />
      <Route path="apply" element={<Apply />} />
      {/* The old sell form is now a path on the Apply page */}
      <Route path="sell" element={<Navigate replace to="/apply?need=sell" />} />
      <Route path="faqs" element={<Faqs />} />
      <Route path="privacy" element={<Privacy />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </>
);

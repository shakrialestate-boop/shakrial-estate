import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import WhatsAppFab from './WhatsAppFab.jsx';
import ChatBot from '../chat/ChatBot.jsx';
import { useScrollToHash } from '../../hooks/useScrollToHash.js';

/** Pages that set their own WhatsApp message render their own button; the Apply page sends its own. */
const ownFab = /^\/((properties|projects)\/[^/]+|apply)/;

export default function Layout() {
  const { pathname } = useLocation();
  useScrollToHash();
  return (
    <>
      <a href="#main" className="sr-only rounded-pill bg-white px-5 py-3 text-label focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-toast">
        Skip to content
      </a>
      <Navbar key={pathname} />
      <main id="main"><Outlet /></main>
      <Footer />
      {!ownFab.test(pathname) && <WhatsAppFab />}
      <ChatBot />
    </>
  );
}

// Layout: the frame shared by every page.
// <Outlet /> is where React Router puts the current page.
import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import ChatWidget from '../chat/ChatWidget.jsx';
import './Layout.css';

export default function Layout() {
  const { pathname, hash } = useLocation();

  // A single-page app does not reload between pages, so handle scrolling ourselves:
  // jump to #section links, otherwise start each new page at the top.
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="layout">
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main" className="layout__main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      {/* The AI mentor chat bubble, available on every page. */}
      <ChatWidget />
    </div>
  );
}

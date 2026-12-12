// Navbar: logo, page links, theme switch, a "Log in" button (or your avatar) and a menu button on small screens.
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Download, LogIn, Menu, Moon, Sun, X } from 'lucide-react';

import Logo from './Logo.jsx';
import { useTheme } from '../../hooks/useTheme.js';
import { useProgress } from '../../hooks/useProgress.js';
import { useProfile } from '../../hooks/useProfile.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useInstallPrompt } from '../../pwa/install.js';
import Avatar from '../Avatar.jsx';
import { totalTopics } from '../../data/roadmap.js';
import './Navbar.css';

const links = [
  { to: '/roadmap', label: 'Roadmap' },
  { to: '/practice', label: 'Practice' },
  { to: '/tutorials', label: 'Tutorials' },
  { to: '/projects', label: 'Projects' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { doneCount } = useProgress();
  const { profile } = useProfile();
  const install = useInstallPrompt();
  const { enabled: accountsOn, loggedIn } = useAuth();
  const percent = Math.round((doneCount / totalTopics) * 100);

  // Close the mobile menu whenever the page changes.
  useEffect(() => setOpen(false), [pathname]);

  // Add a shadow once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the menu with the Escape key.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`navbar ${scrolled ? 'is-scrolled' : ''}`}>
      <nav className="navbar__inner container" aria-label="Main">
        <Link to="/" className="navbar__brand" aria-label="CodeNest home">
          <Logo />
          <span>Code<span className="navbar__brand-accent">Nest</span></span>
        </Link>

        <div className="navbar__right">
          <ul id="nav-links" className={`navbar__links ${open ? 'is-open' : ''}`}>
            {links.map((link) => (
              <li key={link.to}>
                {/* NavLink adds the `active` class when its URL matches the current page. */}
                <NavLink to={link.to} className="navbar__link">
                  {link.label}
                </NavLink>
              </li>
            ))}
            <li>
              <Link to="/roadmap" className="navbar__progress" title="Your roadmap progress">
                <span className="navbar__progress-ring" style={{ '--p': percent }} aria-hidden />
                <span>{percent}% done</span>
              </Link>
            </li>
          </ul>

          {/* Only shown when the browser allows installing CodeNest as an app. */}
          {install && (
            <button type="button" className="navbar__install" onClick={install} title="Install CodeNest as an app">
              <Download size={17} aria-hidden />
              <span>Install app</span>
            </button>
          )}

          <button
            type="button"
            className="navbar__icon-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={19} aria-hidden /> : <Moon size={19} aria-hidden />}
          </button>

          {/* Logged out (and the server is set up): offer to log in. Your avatar still opens the profile. */}
          {accountsOn && !loggedIn && pathname !== '/login' && (
            <Link to="/login" className="navbar__login" title="Log in or create an account">
              <LogIn size={17} aria-hidden />
              <span>Log in</span>
            </Link>
          )}

          <NavLink
            to="/profile"
            className="navbar__avatar"
            aria-label={profile.name ? `${profile.name}: my profile` : 'My profile'}
            title="My profile"
          >
            <Avatar name={profile.name} color={profile.color} photo={profile.photo} size={34} />
          </NavLink>

          <button
            type="button"
            className="navbar__icon-btn navbar__toggle"
            aria-expanded={open}
            aria-controls="nav-links"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </nav>
    </header>
  );
}

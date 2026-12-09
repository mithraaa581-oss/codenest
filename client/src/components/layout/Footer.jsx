// Footer: shown at the bottom of every page.
import { Link } from 'react-router-dom';

import Logo from './Logo.jsx';
import './Footer.css';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__inner container">
        <div className="footer__brand">
          <Logo size={28} />
          <div>
            <strong>CodeNest</strong>
            <p>Learn. Practise. Build.</p>
          </div>
        </div>

        <nav aria-label="Footer">
          <ul className="footer__links">
            <li><Link to="/roadmap">Roadmap</Link></li>
            <li><Link to="/practice">Practice</Link></li>
            <li><Link to="/tutorials">Tutorials</Link></li>
            <li><Link to="/projects">Projects</Link></li>
            <li><Link to="/profile">My profile</Link></li>
          </ul>
        </nav>

        <p className="footer__copy">© {year} CodeNest. Made for curious beginners.</p>
      </div>
    </footer>
  );
}

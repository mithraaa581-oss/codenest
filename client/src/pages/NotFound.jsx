// NotFound: shown for any URL that does not match a page.
import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container" style={{ textAlign: 'center', maxWidth: 560 }}>
        <span className="icon-box" style={{ width: 64, height: 64, marginBottom: 'var(--space-4)' }}>
          <SearchX size={30} aria-hidden />
        </span>
        <h1>Page not found</h1>
        <p style={{ color: 'var(--color-text-muted)' }}>
          This page does not exist — maybe the link has a typo. Every developer sees a 404 now and then!
        </p>
        <Link to="/" className="btn btn--primary">Back to home</Link>
      </div>
    </section>
  );
}

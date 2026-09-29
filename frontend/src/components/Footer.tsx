import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <img className="footer-logo" src="/images/Vyro-logo2.png?v=20260508" alt="" />
          <span className="vyro-brand-text">Vyro</span>
        </div>

        <nav className="footer-links" aria-label="Footer">
          <Link to="/about">About</Link>
          <Link to="/premium">Premium</Link>
          <Link to="/contact">Support</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
        </nav>

        <div className="footer-meta">© {new Date().getFullYear()} Vyro</div>
      </div>
    </footer>
  );
}


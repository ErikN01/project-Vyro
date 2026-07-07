import { Link } from 'react-router-dom';
import AppStoreButtons from '../components/AppStoreButtons';
import './Marketing.css';
import './Premium.css';

const FREE_FEATURES = [
  'Challenges & XP',
  'Leaderboard',
  'Rewards & coins',
  'Daily spin wheel (with ad)',
  'Route tracking',
];

const PREMIUM_FEATURES = [
  'Everything in Free',
  'No ads',
  'Daily spin — no ad required',
  '2× challenge rewards',
  'Exclusive premium challenges',
  'Better coin payouts',
  'Premium badge on profile',
];

export default function Premium() {
  return (
    <div className="marketing-page premium-page">
      <div className="marketing-inner">

        <header className="marketing-hero">
          <div className="premium-badge-label">Vyro Premium</div>
          <h1>Unlock the full<br />Vyro experience</h1>
          <p>
            Train harder, earn more, skip the ads. Premium gives you
            the best of Vyro with no limits.
          </p>
        </header>

        <section className="premium-plans">
          <div className="premium-plan premium-plan--free">
            <div className="premium-plan-header">
              <span className="premium-plan-name">Free</span>
              <div className="premium-plan-price">
                <span className="premium-plan-amount">$0</span>
              </div>
              <p className="premium-plan-desc">Get started with the basics</p>
            </div>
            <ul className="premium-feature-list">
              {FREE_FEATURES.map(f => (
                <li key={f}><span className="pf-check pf-check--yes">✓</span>{f}</li>
              ))}
              <li><span className="pf-check pf-check--warn">✓</span>Ads shown</li>
              <li><span className="pf-check pf-check--warn">✓</span>Standard rewards only</li>
            </ul>
            <Link to="/register" className="premium-plan-btn premium-plan-btn--free">
              Get started
            </Link>
          </div>

          <div className="premium-plan premium-plan--premium">
            <div className="premium-best-value">Best value</div>
            <div className="premium-plan-header">
              <span className="premium-plan-name">Premium</span>
              <div className="premium-plan-price">
                <span className="premium-plan-amount">$4.99</span>
                <span className="premium-plan-period">/month</span>
              </div>
              <p className="premium-plan-yearly">or $34.99/year — save 42%</p>
              <p className="premium-plan-desc">The complete Vyro experience</p>
            </div>
            <ul className="premium-feature-list">
              {PREMIUM_FEATURES.map(f => (
                <li key={f}><span className="pf-check pf-check--yes">✓</span>{f}</li>
              ))}
            </ul>
            <AppStoreButtons size="md" />
            <p className="premium-store-note">Available as in-app purchase on iOS and Android</p>
          </div>
        </section>

        <section className="premium-compare">
          <h2>Free vs Premium</h2>
          <div className="premium-compare-table-wrap">
            <table className="premium-compare-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Free</th>
                  <th>Premium</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Challenges & XP',         '✓', '✓'],
                  ['Leaderboard',             '✓', '✓'],
                  ['Coins & rewards',         '✓', '2×'],
                  ['Daily spin wheel',        'Watch ad', 'Free spin'],
                  ['Ads',                     'Shown', 'None'],
                  ['Exclusive challenges',    '✕', '✓'],
                  ['Premium profile badge',   '✕', '✓'],
                ].map(([feat, free, prem]) => (
                  <tr key={feat}>
                    <td>{feat}</td>
                    <td className={free === '✕' ? 'cmp-no' : ''}>{free}</td>
                    <td className="cmp-premium">{prem}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="marketing-cta-banner">
          <h2>Ready to go Premium?</h2>
          <p>Download Vyro and subscribe inside the app.</p>
          <AppStoreButtons size="lg" />
          <Link to="/challenges" className="marketing-btn marketing-btn-primary">
            Browse challenges
          </Link>
        </div>

      </div>
    </div>
  );
}

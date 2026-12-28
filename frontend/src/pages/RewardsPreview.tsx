import { Link } from 'react-router-dom';
import AppStoreButtons from '../components/AppStoreButtons';
import { useAuth } from '../context/AuthContext';
import { earnMethods, levelTiers, spendCategories } from '../data/rewardsInfo';
import './Marketing.css';
import './RewardsPreview.css';

const RewardsPreview = () => {
  const { user } = useAuth();
  return (
    <div className="marketing-page rewards-preview">
      <div className="marketing-inner">
        <header className="marketing-hero">
          <h1>Train more. Earn more.</h1>
          <p>
            Vyro rewards consistency with XP for your rank and coins you can
            spend in the shop — the more you train, the more you earn.
          </p>
          <AppStoreButtons size="lg" />
        </header>

        <section className="rewards-dual">
          <div className="rewards-dual-card">
            <span className="rewards-dual-icon">XP</span>
            <h2>XP — your rank</h2>
            <p>
              XP tracks long-term progress. Level up to unlock emblems on your
              profile and access better challenges.
            </p>
          </div>
          <div className="rewards-dual-card">
            <img src="/images/vyro-coin.png" alt="Vyro Coin" className="rewards-dual-icon" style={{ width: '2.5rem', height: '2.5rem', objectFit: 'contain' }} />
            <h2>Coins — your wallet</h2>
            <p>
              Coins are earned from challenges, streaks, and the daily spin wheel.
              Spend them on badges and exclusive items in the Vyro shop.
            </p>
          </div>
        </section>

        <section className="rewards-section">
          <h2 className="rewards-section-title">How you earn</h2>
          <div className="rewards-cards-row">
            {earnMethods.map((item) => (
              <div key={item.title} className="rewards-info-card">
                <span className="rewards-info-icon">{item.icon}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rewards-section">
          <h2 className="rewards-section-title">What coins unlock</h2>
          <div className="rewards-cards-row">
            {spendCategories.map((item) => (
              <div key={item.title} className="rewards-info-card">
                <span className="rewards-info-icon">{item.icon}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rewards-section">
          <h2 className="rewards-section-title">Rank &amp; emblem tiers</h2>
          <p className="rewards-section-sub">
            Level up with XP to unlock emblems — your visible proof of progress.
          </p>
          <div className="rewards-tier-table-wrap">
            <table className="rewards-tier-table">
              <thead>
                <tr>
                  <th>Level</th>
                  <th>XP needed</th>
                  <th>Emblem</th>
                  <th>Unlocks</th>
                </tr>
              </thead>
              <tbody>
                {levelTiers.map((tier) => (
                  <tr key={tier.level}>
                    <td>Lvl {tier.level}</td>
                    <td>{tier.xpRequired.toLocaleString('en-US')} XP</td>
                    <td className="tier-emblem">{tier.emblem}</td>
                    <td>{tier.unlocks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rewards-premium-banner">
          <div className="rewards-premium-left">
            <span className="rewards-premium-tag">Vyro Premium</span>
            <h2>Double your rewards. Zero ads.</h2>
            <p>
              Premium members earn 2× coins on every challenge, spin the daily
              wheel for free, and never see an ad.
            </p>
          </div>
          <Link to="/premium" className="rewards-premium-cta">
            See plans
          </Link>
        </section>

        {!user && (
          <div className="marketing-cta-banner">
            <h2>See a challenge you like?</h2>
            <p>Pick one, download Vyro, and start earning XP and coins today.</p>
            <AppStoreButtons size="lg" />
            <Link to="/challenges" className="marketing-btn marketing-btn-primary">
              Browse challenges
            </Link>
            <Link to="/register" className="marketing-btn marketing-btn-secondary">
              Create account
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default RewardsPreview;

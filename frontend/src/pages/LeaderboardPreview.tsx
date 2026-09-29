import { Link } from 'react-router-dom';
import AppStoreButtons from '../components/AppStoreButtons';
import { showcaseLeaderboard } from '../data/showcaseLeaderboard';
import './Marketing.css';
import './LeaderboardPreview.css';

const LeaderboardPreview = () => {
  return (
    <div className="marketing-page leaderboard-preview">
      <div className="marketing-inner">
        <header className="marketing-hero">
          <h1>Global leaderboard</h1>
          <p>
            See who&apos;s climbing the ranks. Compete with XP, earn your emblem,
            and prove you belong at the top — all inside the Vyro app.
          </p>
          <AppStoreButtons size="lg" />
        </header>

        <div className="leaderboard-table-wrap">
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Athlete</th>
                <th>Emblem</th>
                <th>Level</th>
                <th>Total XP</th>
                <th>This week</th>
              </tr>
            </thead>
            <tbody>
              {showcaseLeaderboard.map((entry) => (
                <tr
                  key={entry.rank}
                  className={entry.rank <= 3 ? `leaderboard-row--top${entry.rank}` : ''}
                >
                  <td className="lb-rank">
                    {entry.rank <= 3 ? (
                      <span className={`lb-medal lb-medal--${entry.rank}`}>
                        {entry.rank}
                      </span>
                    ) : (
                      entry.rank
                    )}
                  </td>
                  <td className="lb-name">
                    {entry.name}
                    {entry.country && (
                      <span className="lb-country">{entry.country}</span>
                    )}
                  </td>
                  <td className="lb-emblem">
                    <img
                      src={`/images/emblems/${encodeURIComponent(entry.emblem.toLowerCase())}.png`}
                      alt={entry.emblem}
                      className="lb-emblem-img"
                      title={entry.emblem}
                    />
                  </td>
                  <td>Lvl {entry.level}</td>
                  <td className="lb-xp">{entry.xp.toLocaleString('en-US')}</td>
                  <td className="lb-weekly">+{entry.weeklyXp.toLocaleString('en-US')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="leaderboard-note">
          Example rankings for preview. Live global standings update in the app.
        </p>

        <div className="marketing-cta-banner">
          <h2>Think you can crack the top 10?</h2>
          <p>Download Vyro, complete challenges, and climb the leaderboard.</p>
          <AppStoreButtons size="lg" />
          <Link to="/challenges" className="marketing-btn marketing-btn-primary">
            Browse challenges
          </Link>
          <Link to="/register" className="marketing-btn marketing-btn-secondary">
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardPreview;

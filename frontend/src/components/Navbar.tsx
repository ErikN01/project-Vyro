import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) =>
    location.pathname === path ? 'navbar-link--active' : '';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-spacer" aria-hidden="true" />

        <Link to="/" className="navbar-title" aria-label="Vyro home">
          <img
            className="navbar-title-logo"
            src="/images/Vyro-logo2.png?v=20260521"
            alt="Vyro"
          />
        </Link>

        <div className="navbar-links">
          {user ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/app/challenges">My challenges</Link>
              <Link to="/routes" className={isActive('/routes')}>
                Routes
              </Link>
              <Link to="/leaderboard" className={isActive('/leaderboard')}>
                Leaderboard
              </Link>
              <Link to="/shop">Shop</Link>
              {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
              <Link to="/profile" className="user-info">
                👤 {user.name} ({user.points} pts)
              </Link>
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/challenges" className={isActive('/challenges')}>
                Challenges
              </Link>
              <Link to="/rewards" className={isActive('/rewards')}>
                Rewards
              </Link>
              <Link to="/leaderboard" className={isActive('/leaderboard')}>
                Leaderboard
              </Link>
              <Link to="/routes" className={isActive('/routes')}>
                Routes
              </Link>
              <Link to="/login" className={isActive('/login')}>
                Login
              </Link>
              <Link to="/register" className="register-btn">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

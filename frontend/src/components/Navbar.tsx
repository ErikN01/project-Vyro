import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const close = () => setMenuOpen(false);

  const isActive = (path: string) =>
    location.pathname === path ? 'navbar-link--active' : '';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-title" aria-label="Vyro home" onClick={close}>
          <img
            className="navbar-title-logo"
            src="/images/Vyro-logo2.png?v=20260521"
            alt="Vyro"
          />
        </Link>

        {/* Desktop links */}
        <div className="navbar-links">
          {user ? (
            <>
              <Link to="/dashboard"   className={isActive('/dashboard')}>Dashboard</Link>
              <Link to="/challenges"  className={isActive('/challenges')}>Challenges</Link>
              <Link to="/rewards"     className={isActive('/rewards')}>Rewards</Link>
              <Link to="/minigames"   className={isActive('/minigames')}>Minigames</Link>
              <Link to="/routes"      className={isActive('/routes')}>Routes</Link>
              <Link to="/leaderboard" className={isActive('/leaderboard')}>Leaderboard</Link>
              {user.role === 'admin' && <Link to="/admin">Admin</Link>}
              <Link to="/profile" className="user-info">
                {user.username || user.name}
              </Link>
              <button onClick={handleLogout} className="logout-btn">Logout</button>
            </>
          ) : (
            <>
              <Link to="/challenges"  className={isActive('/challenges')}>Challenges</Link>
              <Link to="/rewards"     className={isActive('/rewards')}>Rewards</Link>
              <Link to="/minigames"   className={isActive('/minigames')}>Minigames</Link>
              <Link to="/leaderboard" className={isActive('/leaderboard')}>Leaderboard</Link>
              <Link to="/routes"      className={isActive('/routes')}>Routes</Link>
              <Link to="/login"       className={isActive('/login')}>Login</Link>
              <Link to="/register"    className="register-btn">Sign up</Link>
            </>
          )}
        </div>

        {/* Hamburger — mobile only */}
        <button
          className={`navbar-hamburger${menuOpen ? ' is-open' : ''}`}
          onClick={() => setMenuOpen(o => !o)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          <span /><span /><span />
        </button>
      </div>

      {/* Mobile drawer */}
      <div className={`navbar-mobile-menu${menuOpen ? ' is-open' : ''}`}>
        {user ? (
          <>
            <div className="navbar-mobile-user">{user.username || user.name}</div>
            <Link to="/dashboard"   className={isActive('/dashboard')}   onClick={close}>Dashboard</Link>
            <Link to="/challenges"  className={isActive('/challenges')}  onClick={close}>Challenges</Link>
            <Link to="/rewards"     className={isActive('/rewards')}     onClick={close}>Rewards</Link>
            <Link to="/minigames"   className={isActive('/minigames')}   onClick={close}>Minigames</Link>
            <Link to="/routes"      className={isActive('/routes')}      onClick={close}>Routes</Link>
            <Link to="/leaderboard" className={isActive('/leaderboard')} onClick={close}>Leaderboard</Link>
            <Link to="/profile"     className={isActive('/profile')}     onClick={close}>Profile</Link>
            {user.role === 'admin' && <Link to="/admin" onClick={close}>Admin</Link>}
            <button className="navbar-mobile-logout" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/challenges"  className={isActive('/challenges')}  onClick={close}>Challenges</Link>
            <Link to="/rewards"     className={isActive('/rewards')}     onClick={close}>Rewards</Link>
            <Link to="/minigames"   className={isActive('/minigames')}   onClick={close}>Minigames</Link>
            <Link to="/leaderboard" className={isActive('/leaderboard')} onClick={close}>Leaderboard</Link>
            <Link to="/routes"      className={isActive('/routes')}      onClick={close}>Routes</Link>
            <Link to="/login"       className={isActive('/login')}       onClick={close}>Login</Link>
            <Link to="/register"    className="navbar-mobile-signup"     onClick={close}>Sign up free</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

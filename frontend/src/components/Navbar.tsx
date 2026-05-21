import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo-link" aria-label="Vyro home">
          <img
            className="navbar-logo"
            src="/images/Vyro-logo2.png?v=20260521"
            alt=""
          />
        </Link>

        <Link to="/" className="navbar-title" aria-label="Vyro home">
          <span className="vyro-brand-text-glow">
            <span className="vyro-brand-text">Vyro</span>
          </span>
        </Link>

        <div className="navbar-links">
          {user ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/challenges">Challenges</Link>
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
              <Link to="/login">Login</Link>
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

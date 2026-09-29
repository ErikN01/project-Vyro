import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import ChallengesPreview from './pages/ChallengesPreview';
import RewardsPreview from './pages/RewardsPreview';
import LeaderboardPreview from './pages/LeaderboardPreview';
import ProgressionPlans from './pages/ProgressionPlans';
import RoutePlanner from './pages/RoutePlanner';
import Admin from './pages/Admin';
import Contact from './pages/Contact';
import Premium from './pages/Premium';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Minigames from './pages/Minigames';
import ReactionGame from './pages/ReactionGame';
import MemoryGame from './pages/MemoryGame';
import TapGame from './pages/TapGame';
import About from './pages/About';
import ProtectedRoute from './components/ProtectedRoute';
import Footer from './components/Footer';
import VyroMobileBg from './components/VyroMobileBg';
import { preloadAll } from './lib/preload';
import './App.css';

function AppContent() {
  useEffect(() => { preloadAll(); }, []);

  return (
    <div className="app">
      <VyroMobileBg />
      <Navbar />
      <main className="main-content">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/app" element={<Home />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/about" element={<About />} />
              <Route path="/premium" element={<Premium />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/challenges" element={<ChallengesPreview />} />
              <Route path="/rewards" element={<RewardsPreview />} />
              <Route path="/leaderboard" element={<LeaderboardPreview />} />
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route path="/app/challenges" element={<Navigate to="/challenges" replace />} />
              <Route
                path="/progression"
                element={
                  <ProtectedRoute>
                    <ProgressionPlans />
                  </ProtectedRoute>
                }
              />
              <Route path="/routes" element={<RoutePlanner />} />
              <Route path="/minigames" element={<Minigames />} />
              <Route
                path="/minigames/reaction"
                element={<ProtectedRoute><ReactionGame /></ProtectedRoute>}
              />
              <Route
                path="/minigames/memory"
                element={<ProtectedRoute><MemoryGame /></ProtectedRoute>}
              />
              <Route
                path="/minigames/tap"
                element={<ProtectedRoute><TapGame /></ProtectedRoute>}
              />
              <Route path="/shop" element={<Navigate to="/rewards" replace />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <Admin />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;




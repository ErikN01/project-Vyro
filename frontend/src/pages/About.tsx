import { Link } from 'react-router-dom';
import AppStoreButtons from '../components/AppStoreButtons';
import './About.css';

const About = () => {
  return (
    <div className="about-page">
      <div className="about-hero">
        <h1>About <span className="vyro-brand-text">Vyro</span></h1>
        <p className="about-hero-sub">
          Fitness should feel rewarding. We built Vyro to make that happen.
        </p>
      </div>

      <div className="about-content">
        <section className="about-section">
          <h2>What is Vyro?</h2>
          <p>
            Vyro is a fitness rewards platform where your training actually pays off.
            Complete challenges, spin the daily wheel, play minigames, and earn coins
            you can spend in the rewards shop — all while tracking your progress and
            levelling up over time.
          </p>
          <p>
            The app is built for people who want a little extra motivation beyond the
            workout itself. Whether you're a beginner getting started or someone who
            trains every day, Vyro gives you something to work toward.
          </p>
        </section>

        <section className="about-section">
          <h2>Our mission</h2>
          <p>
            We believe that consistency is the hardest part of fitness — and that the
            right rewards system can make a real difference. Our mission is to build a
            platform that keeps you showing up, day after day, by making progress
            visible and worthwhile.
          </p>
        </section>

        <div className="about-highlights">
          <div className="about-highlight-card">
            <div className="about-highlight-icon">01</div>
            <h3>Challenges</h3>
            <p>Daily and weekly fitness challenges that push you to do more.</p>
          </div>
          <div className="about-highlight-card">
            <div className="about-highlight-icon">02</div>
            <h3>Coin rewards</h3>
            <p>Earn coins for completing workouts, challenges, and minigames.</p>
          </div>
          <div className="about-highlight-card">
            <div className="about-highlight-icon">03</div>
            <h3>Minigames</h3>
            <p>Quick daily games — a fun way to earn bonus coins every day.</p>
          </div>
          <div className="about-highlight-card">
            <div className="about-highlight-icon">04</div>
            <h3>Progression</h3>
            <p>Level up over time and see your fitness journey grow.</p>
          </div>
        </div>

        <section className="about-section">
          <h2>Still early</h2>
          <p>
            Vyro is actively being developed. The mobile app is on its way, and the web
            platform is where we're building the foundation. If you find a bug, have a
            suggestion, or just want to say hi — we'd love to hear from you.
          </p>
          <Link to="/contact" className="about-contact-btn btn btn-primary">
            Get in touch
          </Link>
        </section>

        <div className="about-app-section">
          <p className="about-app-label">Coming to mobile</p>
          <AppStoreButtons size="lg" />
        </div>
      </div>
    </div>
  );
};

export default About;

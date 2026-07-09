import './Contact.css';

const FAQ = [
  {
    q: 'How do I earn coins?',
    a: 'Complete challenges, maintain daily streaks, and spin the daily wheel to earn coins.',
  },
  {
    q: 'What is Vyro Premium?',
    a: 'Premium removes all ads, gives you a free daily spin (no ad required), doubles your challenge rewards, and unlocks exclusive challenges. Available as a monthly or yearly in-app purchase.',
  },
  {
    q: 'Where can I spend my coins?',
    a: 'Coins can be spent in the Vyro shop on badges and exclusive items. You can also earn extra coins from the daily spin wheel inside the app.',
  },
  {
    q: 'My progress isn\'t syncing — what do I do?',
    a: 'Make sure you\'re connected to the internet and logged in with the same account on both the app and website. Try logging out and back in.',
  },
  {
    q: 'How do I cancel my Premium subscription?',
    a: 'Subscriptions are managed through the App Store (iOS) or Google Play (Android). Go to your subscription settings in the respective store to cancel.',
  },
  {
    q: 'I found a bug or have a suggestion',
    a: 'We\'d love to hear it! Send us an email at the address below and we\'ll get back to you as soon as possible.',
  },
];

export default function Contact() {
  return (
    <div className="contact-page">
      <div className="contact-card">
        <h1>Support</h1>
        <p className="contact-subtitle">
          Find answers below or reach out directly — we're happy to help.
        </p>

        <section className="contact-faq">
          <h2>Frequently asked questions</h2>
          <div className="contact-faq-list">
            {FAQ.map(item => (
              <div key={item.q} className="contact-faq-item">
                <p className="contact-faq-q">{item.q}</p>
                <p className="contact-faq-a">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="contact-email-section">
          <h2>Still need help?</h2>
          <p>Email us and we'll get back to you within 1–2 business days.</p>
          <a className="contact-email-btn" href="mailto:vyro.2026@hotmail.com">
            vyro.2026@hotmail.com
          </a>
        </section>
      </div>
    </div>
  );
}

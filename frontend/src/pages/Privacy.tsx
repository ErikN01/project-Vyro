import './Legal.css';

export default function Privacy() {
  return (
    <div className="legal-page">
      <div className="legal-card">
        <h1>Privacy Policy</h1>
        <p className="legal-updated">Last updated: 2026-05-08</p>

        <h2>1. What we collect</h2>
        <ul>
          <li><strong>Contact info</strong>: e.g. email address if you contact us.</li>
          <li><strong>Usage data</strong>: basic analytics/diagnostics to improve the site (if enabled).</li>
        </ul>

        <h2>2. How we use data</h2>
        <ul>
          <li>To respond to messages and support requests.</li>
          <li>To operate and improve the website and service.</li>
          <li>To prevent abuse and secure the service.</li>
        </ul>

        <h2>3. Sharing</h2>
        <p>
          We don’t sell your personal data. We may use service providers (e.g. hosting/email) to operate the site.
        </p>

        <h2>4. Retention</h2>
        <p>
          We keep data only as long as needed for the purposes described above and to meet legal obligations.
        </p>

        <h2>5. Your choices</h2>
        <p>
          You can contact us to request access, correction, or deletion of your data where applicable.
        </p>

        <h2>6. Contact</h2>
        <p>
          You can reach us using the Contact page on this website.
        </p>
      </div>
    </div>
  );
}


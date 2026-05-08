import { useState } from 'react';
import './Contact.css';

export default function Contact() {
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Netlify Forms works by static HTML parsing. The hidden form below ensures
  // Netlify detects the form name at build time.
  const formName = 'contact';

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('idle');

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);

      const body = new URLSearchParams();
      for (const [k, v] of formData.entries()) {
        body.append(k, String(v));
      }

      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      if (!res.ok) throw new Error('Failed');
      form.reset();
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="contact-page">
      {/* Netlify form detection */}
      <form name={formName} data-netlify="true" hidden>
        <input type="text" name="name" />
        <input type="email" name="email" />
        <textarea name="message" />
      </form>

      <div className="contact-card">
        <h1>Contact</h1>
        <p className="contact-subtitle">Send us a message and we’ll get back to you.</p>

        {status === 'success' && (
          <div className="contact-alert success">Message sent. Thanks!</div>
        )}
        {status === 'error' && (
          <div className="contact-alert error">Could not send message. Please try again.</div>
        )}

        <form
          className="contact-form"
          name={formName}
          method="POST"
          data-netlify="true"
          onSubmit={onSubmit}
        >
          <input type="hidden" name="form-name" value={formName} />

          <label>
            Name
            <input name="name" type="text" autoComplete="name" required />
          </label>

          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>

          <label>
            Message
            <textarea name="message" rows={6} required />
          </label>

          <button type="submit" className="contact-submit">
            Send message
          </button>
        </form>
      </div>
    </div>
  );
}


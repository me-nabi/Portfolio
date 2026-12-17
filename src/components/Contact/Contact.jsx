import { useState } from 'react';
import { useReveal } from '../../hooks/useReveal';
import { EMAIL, CONTACT_ENDPOINT, LINKS, RESUME_URL, RESUME_FILENAME } from '../../data/site';
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  GitHubIcon,
  HuggingFaceIcon,
  LinkedInIcon,
  MailIcon,
  PinIcon,
} from '../Icons';
import styles from './Contact.module.css';

const CHANNELS = [
  { label: 'LinkedIn', handle: 'in/menabi', href: LINKS.linkedin, Icon: LinkedInIcon },
  { label: 'GitHub', handle: 'me-nabi', href: LINKS.github, Icon: GitHubIcon },
  { label: 'Hugging Face', handle: 'me-nabi', href: LINKS.huggingface, Icon: HuggingFaceIcon },
];

const Contact = () => {
  const { ref, revealClass } = useReveal({ threshold: 0.05 });
  // 'idle' | 'sending' | 'sent' | 'error'
  const [status, setStatus] = useState('idle');
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // never hand the visitor off to a third-party page
    if (status === 'sending') return;

    const form = e.currentTarget;
    setStatus('sending');

    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });

      // FormSubmit can answer 200 with {"success":"false"} — an HTTP-status-only
      // check would report those failures as sent, so read the body too.
      const data = await res.json().catch(() => ({}));
      const ok = res.ok && data.success !== 'false' && data.success !== false && !data.error;
      if (!ok) throw new Error(data.message || `HTTP ${res.status}`);

      setStatus('sent');
      form.reset();
    } catch (err) {
      // Friendly line + mailto for the visitor; the real reason goes to the
      // console so a silent breakage is diagnosable.
      console.error('[contact] submit failed:', err.message);
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div ref={ref} className={`container ${styles.grid} ${revealClass}`}>
        <div className={styles.intro}>
          <span className="section-index">06 / Contact</span>
          <h2 id="contact-title" className={`section-title ${styles.title}`}>
            Get in touch
          </h2>
          <p className={styles.lede}>
            Open to roles in AI, computer vision and physical AI. Email is the fastest way to
            reach me.
          </p>

          <div className={styles.emailRow}>
            <a href={`mailto:${EMAIL}`} className={styles.email}>
              <MailIcon size={18} />
              {EMAIL}
            </a>
            <button type="button" className={styles.copy} onClick={copyEmail} aria-label="Copy email address">
              {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
              <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <p className={styles.location}>
            <PinIcon size={16} /> Bengaluru, India · open to relocation and remote
          </p>

          <ul className={styles.channels}>
            {CHANNELS.map(({ label, handle, href, Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer" className={styles.channel}>
                  <Icon size={18} />
                  <span className={styles.channelLabel}>{label}</span>
                  <span className={styles.channelHandle}>{handle}</span>
                </a>
              </li>
            ))}
            <li>
              <a href={RESUME_URL} download={RESUME_FILENAME} className={styles.channel}>
                <DownloadIcon size={18} />
                <span className={styles.channelLabel}>Résumé</span>
                <span className={styles.channelHandle}>PDF</span>
              </a>
            </li>
          </ul>
        </div>

        <form
          className={styles.form}
          action={CONTACT_ENDPOINT || undefined}
          method="POST"
          onSubmit={handleSubmit}
        >
          <p className={styles.formTitle}>Send a message</p>
          {/* FormSubmit control fields. _honey is a honeypot: bots fill it in,
              humans can't see it, and anything with it filled is dropped. */}
          <input type="hidden" name="_subject" value="Portfolio — new message" />
          <input type="hidden" name="_template" value="table" />
          <input type="hidden" name="_captcha" value="false" />
          <input
            type="text"
            name="_honey"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className={styles.honeypot}
          />

          <div className={styles.field}>
            <label htmlFor="contact-name">Name</label>
            <input id="contact-name" type="text" name="name" autoComplete="name" required />
          </div>

          <div className={styles.field}>
            <label htmlFor="contact-email">Email</label>
            <input
              id="contact-email"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              placeholder="A role, a project, or a question about my work…"
              required
            />
          </div>

          {CONTACT_ENDPOINT ? (
            <button
              type="submit"
              className={`btn btn-primary ${styles.submit}`}
              disabled={status === 'sending' || status === 'sent'}
            >
              {status === 'sending' && 'Sending…'}
              {status === 'sent' && 'Message sent'}
              {(status === 'idle' || status === 'error') && 'Send message'}
            </button>
          ) : (
            <a href={`mailto:${EMAIL}`} className={`btn btn-primary ${styles.submit}`}>
              Email me
            </a>
          )}

          <p
            className={`${styles.status} ${status === 'error' ? styles.error : ''} ${status === 'sent' ? styles.ok : ''}`}
            role="status"
            aria-live="polite"
          >
            {status === 'sent' && 'Thanks! I usually reply within a day.'}
            {status === 'error' && (
              <>
                That didn’t go through. Please email me at{' '}
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
              </>
            )}
          </p>
        </form>
      </div>
    </section>
  );
};

export default Contact;

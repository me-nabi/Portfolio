import { useState } from 'react';
import { useReveal } from '../../hooks/useReveal';
import { EMAIL, CONTACT_ENDPOINT } from '../../data/site';
import styles from './Contact.module.css';

const SOCIALS = [
  {
    label: 'GitHub',
    href: 'https://github.com/me-nabi',
    path: 'M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z',
  },
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com/in/md-ehtasham-nabi-609088259',
    path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z',
  },
  {
    label: 'X (Twitter)',
    href: 'https://x.com/MdEhtashamNabi',
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
];

const Contact = () => {
  const { ref, className } = useReveal();
  // 'idle' | 'sending' | 'sent' | 'error'
  const [status, setStatus] = useState('idle');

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
      const ok =
        res.ok && data.success !== 'false' && data.success !== false && !data.error;
      if (!ok) throw new Error(data.message || `HTTP ${res.status}`);

      setStatus('sent');
      form.reset();
    } catch (err) {
      // The visitor gets a friendly line + a mailto; the real reason goes to the
      // console, so a silent breakage (dead endpoint, form not activated, quota
      // exceeded) is diagnosable instead of just "send failed".
      console.error('[contact] submit failed:', err.message);
      setStatus('error');
    }
  };

  return (
    <section
      id="deploy_me"
      ref={ref}
      className={className}
      style={{ marginTop: '4rem', marginBottom: '4rem' }}
    >
        <div className={styles.contactInner}>
            <div className={styles.contactHeading}>
                <h2>Let&apos;s work <span className={styles.contactAccent}>together</span></h2>
                <span className={styles.contactAlias}>&gt;_ fine_tune_me()</span>
            </div>

            <div className={styles.contactCard}>
                <div className={styles.contactTerminalLines}>
                    <div className={styles.terminalLine}>
                        <span className={styles.tPrompt}>root@ai-env:~#</span>
                        <span className={styles.tText}>cat availability.json</span>
                    </div>
                    <div className={styles.terminalLine}>
                        <span className={styles.tKey}>STATUS:</span>
                        <span className={styles.tVal}>CONNECT</span>
                    </div>
                    <div className={styles.terminalLine}>
                        <span className={styles.tKey}>LOCATION:</span>
                        <span className={styles.tText}>"Bengaluru, IN · open to relocation & remote"</span>
                    </div>
                </div>

                <form
                  className={styles.contactForm}
                  action={CONTACT_ENDPOINT || undefined}
                  method="POST"
                  onSubmit={handleSubmit}
                >
                    {/* FormSubmit control fields — not shown to the visitor.
                        _honey is a honeypot: bots fill it in, humans can't see it,
                        and anything with it filled gets dropped as spam. */}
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

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel} htmlFor="contact-name">
                            const <span className={styles.tKey}>name</span> =
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          className={styles.formInput}
                          name="name"
                          autoComplete="name"
                          placeholder='"Your Name"'
                          required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel} htmlFor="contact-email">
                            const <span className={styles.tKey}>email</span> =
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          className={styles.formInput}
                          name="email"
                          autoComplete="email"
                          placeholder='"your@email.com"'
                          required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel} htmlFor="contact-message">
                            const <span className={styles.tKey}>message</span> =
                        </label>
                        <textarea
                          id="contact-message"
                          className={`${styles.formInput} ${styles.formTextarea}`}
                          name="message"
                          placeholder='"How can we work together?"'
                          required
                        ></textarea>
                    </div>

                    {CONTACT_ENDPOINT ? (
                        <button
                          type="submit"
                          className={styles.formSubmit}
                          disabled={status === 'sending' || status === 'sent'}
                        >
                            {status === 'sending' && '>_ sending...'}
                            {status === 'sent' && '>_ message sent ✓'}
                            {(status === 'idle' || status === 'error') && '>_ execute_send()'}
                        </button>
                    ) : (
                        /* No working endpoint configured — don't pretend to send and
                           silently drop the message. Send them straight to email. */
                        <a
                          href={`mailto:${EMAIL}`}
                          className={`${styles.formSubmit} ${styles.formSubmitLink}`}
                        >
                            &gt;_ email_me()
                        </a>
                    )}

                    <p
                      className={`${styles.formStatus} ${status === 'error' ? styles.statusError : ''} ${status === 'sent' ? styles.statusOk : ''}`}
                      role="status"
                      aria-live="polite"
                    >
                        {status === 'sent' && '// message delivered — I usually reply within 24h'}
                        {status === 'error' && (
                            <>
                                {'// send failed. Reach me directly at '}
                                <a href={`mailto:${EMAIL}`} className={styles.statusLink}>{EMAIL}</a>
                            </>
                        )}
                        {!CONTACT_ENDPOINT && status === 'idle' &&
                            '// form is offline — use the button above or the links below'}
                    </p>
                </form>

                <div className={styles.contactLinks}>
                    <a href={`mailto:${EMAIL}`} className={styles.contactIconLink} aria-label="Email">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                            <polyline points="22,6 12,13 2,6"></polyline>
                        </svg>
                    </a>
                    <a href={`mailto:${EMAIL}`} className={styles.contactEmailText}>{EMAIL}</a>

                    <span className={styles.contactDivider}>|</span>

                    {SOCIALS.map((social) => (
                        <a
                          key={social.label}
                          href={social.href}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.contactIconBtn}
                          aria-label={social.label}
                          title={social.label}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d={social.path} />
                            </svg>
                        </a>
                    ))}
                </div>
            </div>
        </div>
    </section>
  );
};

export default Contact;
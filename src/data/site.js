// Shared site-level constants.

// Served from /public rather than Google Drive. A Drive link depends on the
// file's sharing permissions staying public, can throw an interstitial, and
// isn't a real download — this is a direct, versioned asset.
export const RESUME_URL = '/Md_Ehtasham_Nabi_Resume.pdf';
export const RESUME_FILENAME = 'Md_Ehtasham_Nabi_Resume.pdf';

export const EMAIL = 'menabi2004@gmail.com';

// Contact form endpoint. Submissions are delivered to EMAIL as a normal email.
//
// FormSubmit needs no account. On the FIRST submission it emails you a one-time
// activation link — click it once and every message after that lands in your
// inbox automatically. Until you click it, sends will fail.
//
// The old endpoint (formspree.io/f/xvgzovwy) was DEAD — it returned "Form not
// found", so every message sent through the site was being silently lost.
//
// Swap to Formspree later by setting this to 'https://formspree.io/f/<form-id>';
// the form code works with either. Set to null to fall back to a mailto button.
export const CONTACT_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL}`;

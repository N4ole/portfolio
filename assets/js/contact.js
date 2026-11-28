/**
 * contact.js : formulaire de contact envoyé via Formspree (sans rechargement).
 *
 * ▶ Pour activer le formulaire : coller ici l'URL de votre formulaire Formspree,
 *   par exemple 'https://formspree.io/f/abcdwxyz' (voir README, section Formspree).
 *   Tant que la constante est vide, un bouton mailto: s'affiche à la place.
 */
export const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mjywdrdg';

import { ready } from './main.js';
import { t, onLangChange } from './i18n.js';
import { email } from './site.js';

await ready;

const form = document.querySelector('[data-contact-form]');
const fallback = document.querySelector('[data-form-fallback]');
const status = document.querySelector('[data-form-status]');

const ICONS = {
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
  error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><path d="M12 16h.01"/></svg>',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Renvoie le message d'erreur d'un champ, ou '' s'il est valide. */
function validateField(field) {
  const value = field.value.trim();
  if (field.required && !value) return t('contact.err.required');
  if (field.type === 'email' && value && !EMAIL_RE.test(value)) return t('contact.err.email');
  const min = Number(field.getAttribute('minlength') || 0);
  if (min && value.length < min) return t('contact.err.short', { min });
  return '';
}

function showFieldError(field, message) {
  const errorEl = document.getElementById(field.getAttribute('aria-describedby'));
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (errorEl) errorEl.textContent = message;
}

function showStatus(type, message) {
  status.hidden = false;
  status.className = `form-status form-status--${type}`;
  status.innerHTML = ICONS[type];
  const p = document.createElement('p');
  p.style.margin = '0';
  p.textContent = message;
  status.append(p);
}

function initForm() {
  const fields = [...form.querySelectorAll('input:not([name="_gotcha"]), textarea')];
  const submit = form.querySelector('[type="submit"]');
  const submitLabel = submit.querySelector('span');

  fields.forEach((field) => {
    // Validation à la sortie du champ, puis en direct une fois l'erreur affichée
    field.addEventListener('blur', () => { if (field.value) showFieldError(field, validateField(field)); });
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') showFieldError(field, validateField(field));
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let firstInvalid = null;
    fields.forEach((field) => {
      const msg = validateField(field);
      showFieldError(field, msg);
      if (msg && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      showStatus('error', t('contact.err.summary'));
      firstInvalid.focus();
      return;
    }
    // Honeypot rempli : on fait semblant que tout va bien, sans rien envoyer.
    if (form.elements._gotcha.value) {
      form.reset();
      showStatus('ok', t('contact.form.success'));
      return;
    }

    submit.disabled = true;
    submitLabel.textContent = t('contact.form.sending');
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`Formspree ${res.status}`);
      form.reset();
      fields.forEach((f) => f.removeAttribute('aria-invalid'));
      showStatus('ok', t('contact.form.success'));
    } catch (err) {
      console.warn(err);
      showStatus('error', t('contact.form.failure', { email: email() }));
    } finally {
      submit.disabled = false;
      submitLabel.textContent = t('contact.form.send');
    }
  });

  onLangChange(() => {
    fields.forEach((f) => { if (f.getAttribute('aria-invalid') === 'true') showFieldError(f, validateField(f)); });
  });
}

if (form) {
  if (FORMSPREE_ENDPOINT) {
    form.hidden = false;
    form.action = FORMSPREE_ENDPOINT;
    form.method = 'POST';
    if (fallback) fallback.hidden = true;
    initForm();
  } else if (fallback) {
    fallback.hidden = false;
  }
}

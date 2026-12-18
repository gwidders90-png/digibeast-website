// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.mobile-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // FAQ accordion
  document.querySelectorAll('.faq-item').forEach((item) => {
    const q = item.querySelector('.faq-q');
    if (!q) return;
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach((el) => el.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  // ---------------------------------------------------------------------------
  // Forms
  // Forms are sent to Formspree with AJAX (fetch), so visitors stay on the page.
  // If an endpoint is left blank, that form opens the visitor's email app
  // instead, so no message is ever silently lost.
  // ---------------------------------------------------------------------------
  // Formspree forms. Trial requests go to the contact form with their own
  // subject line; give them a form of their own by pasting its URL below.
  const FORM_ENDPOINTS = {
    contact: 'https://formspree.io/f/mrpkaqyv',
    newsletter: 'https://formspree.io/f/mnpvbdge',
    trial: '', // leave blank to send trial requests to the contact endpoint
  };
  const CONTACT_EMAIL = 'accounts@digibeast.com.au';

  // Zoho Campaigns newsletter list. Paste the values from the embedded sign-up
  // form Zoho gives you: `action` is the <form action="..."> address and
  // `fields` are its hidden inputs (name: value). While `action` is blank,
  // newsletter sign-ups keep going to Formspree (FORM_ENDPOINTS.newsletter).
  const ZOHO_SIGNUP = {
    action: '',
    emailField: 'CONTACT_EMAIL',
    fields: {},
  };

  // Zoho's sign-up endpoint doesn't allow reading its reply from another site,
  // so the form is posted into a hidden frame and the visitor stays on the page.
  // Zoho then emails them a confirmation link (double opt-in).
  const postToZoho = (email) => new Promise((resolve) => {
    const name = 'zc-frame-' + Date.now();
    const frame = document.createElement('iframe');
    frame.name = name;
    frame.title = 'Newsletter sign-up';
    frame.hidden = true;
    const f = document.createElement('form');
    f.method = 'POST';
    f.action = ZOHO_SIGNUP.action;
    f.target = name;
    f.hidden = true;
    const add = (k, v) => {
      const i = document.createElement('input');
      i.type = 'hidden'; i.name = k; i.value = v;
      f.appendChild(i);
    };
    Object.entries(ZOHO_SIGNUP.fields).forEach(([k, v]) => add(k, v));
    add(ZOHO_SIGNUP.emailField, email);
    document.body.append(frame, f);
    const done = () => { setTimeout(() => { frame.remove(); f.remove(); }, 1000); resolve(); };
    frame.addEventListener('load', done, { once: true });
    setTimeout(done, 8000);
    f.submit();
  });

  // Sends a form to Formspree with AJAX, so visitors stay on the page.
  // `subject` becomes the email subject; `_gotcha` is Formspree's spam trap.
  const postForm = async (endpoint, data, subject) => {
    if (data.get('_gotcha')) return; // filled in by a bot: drop it quietly
    if (subject) data.set('_subject', subject);
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: data,
    });
    if (!res.ok) {
      let message = '';
      try {
        const json = await res.json();
        if (json && Array.isArray(json.errors)) message = json.errors.map((er) => er.message).join(' ');
      } catch (e) { /* not JSON */ }
      const err = new Error('Request failed: ' + res.status);
      err.userMessage = message;
      throw err;
    }
  };

  // Hidden spam trap on every form: people never see it, bots fill it in.
  document.querySelectorAll('.newsletter-form, #contact-form, #trial-form').forEach((form) => {
    const trap = document.createElement('input');
    trap.type = 'text';
    trap.name = '_gotcha';
    trap.tabIndex = -1;
    trap.autocomplete = 'off';
    trap.setAttribute('aria-hidden', 'true');
    trap.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0;';
    form.appendChild(trap);
  });

  const openMail = (subject, body) => {
    window.location.href = 'mailto:' + CONTACT_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
  };

  // Newsletter form
  document.querySelectorAll('.newsletter-form').forEach((form) => {
    const note = form.parentElement.querySelector('.newsletter-status');
    const originalNote = note ? note.innerHTML : '';
    const setNote = (text, isError) => {
      if (!note) return;
      note.textContent = text;
      note.style.color = isError ? '#ff6b6b' : '';
      setTimeout(() => { note.innerHTML = originalNote; note.style.color = ''; }, 6000);
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (!input || !input.value || !input.checkValidity()) {
        setNote('Please enter a valid email address.', true);
        return;
      }
      const btn = form.querySelector('button');
      const original = btn.innerHTML;

      if (ZOHO_SIGNUP.action) {
        if (form.querySelector('[name="_gotcha"]')?.value) return; // bot
        btn.disabled = true;
        await postToZoho(input.value.trim());
        btn.innerHTML = '&#10003;';
        input.value = '';
        setNote('Almost done! Check your inbox and click the link to confirm your subscription.');
        setTimeout(() => { btn.innerHTML = original; btn.disabled = false; }, 6000);
        return;
      }

      if (!FORM_ENDPOINTS.newsletter) {
        openMail('Newsletter sign-up', 'Please add ' + input.value + ' to the DigiBeast Studios newsletter.');
        setNote('Your email app should open — send the message to finish signing up.');
        return;
      }

      btn.disabled = true;
      try {
        await postForm(FORM_ENDPOINTS.newsletter, new FormData(form), 'Newsletter sign-up');
        btn.innerHTML = '&#10003;';
        input.value = '';
        setNote("You're subscribed. Thanks for joining!");
      } catch (err) {
        setNote("Sorry, that didn't go through. Please try again or email " + CONTACT_EMAIL + '.', true);
      } finally {
        btn.disabled = false;
        setTimeout(() => { btn.innerHTML = original; }, 2000);
      }
    });
  });

  // Contact form
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = document.getElementById('form-status');
      const required = contactForm.querySelectorAll('[required]');
      let valid = true;
      required.forEach((field) => { if (!field.value.trim() || !field.checkValidity()) valid = false; });

      if (!valid) {
        status.textContent = 'Please fill in all required fields (with a valid email) before sending.';
        status.className = 'form-status err';
        return;
      }

      const data = new FormData(contactForm);

      if (!FORM_ENDPOINTS.contact) {
        const body = 'Name: ' + data.get('name') + '\nEmail: ' + data.get('email') +
          '\nGame: ' + data.get('game') + '\n\n' + data.get('message');
        openMail('[' + data.get('topic') + '] Website enquiry', body);
        status.textContent = 'Your email app should open with your message ready — just hit send. Nothing opened? Email us at ' + CONTACT_EMAIL + '.';
        status.className = 'form-status ok';
        return;
      }

      const btn = contactForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      status.textContent = 'Sending…';
      status.className = 'form-status';
      try {
        await postForm(FORM_ENDPOINTS.contact, data, '[' + data.get('topic') + '] Website enquiry');
        status.textContent = "Thanks — your message has been sent. We'll get back to you within 2-3 business days.";
        status.className = 'form-status ok';
        contactForm.reset();
      } catch (err) {
        status.textContent = (err.userMessage ? err.userMessage + ' ' : "Sorry, your message couldn't be sent. ") + 'Please try again or email us at ' + CONTACT_EMAIL + '.';
        status.className = 'form-status err';
      } finally {
        btn.disabled = false;
      }
    });
  }

  // Trial access form
  const trialForm = document.getElementById('trial-form');
  if (trialForm) {
    const wanted = new URLSearchParams(window.location.search).get('game');
    if (wanted) {
      const box = trialForm.querySelector('[data-game="' + wanted + '"]');
      if (box) box.checked = true;
    }

    trialForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = document.getElementById('trial-status');
      const games = [...trialForm.querySelectorAll('input[name="games"]:checked')].map((el) => el.value);
      let valid = games.length > 0;
      trialForm.querySelectorAll('[required]').forEach((field) => {
        if (field.type === 'checkbox' ? !field.checked : (!field.value.trim() || !field.checkValidity())) valid = false;
      });
      if (!valid) {
        status.textContent = 'Please fill in your name and a valid email, pick at least one game, and confirm your age.';
        status.className = 'form-status err';
        return;
      }

      const data = new FormData(trialForm);
      data.set('games', games.join(', '));
      data.set('topic', 'Trial access request');
      const endpoint = FORM_ENDPOINTS.trial || FORM_ENDPOINTS.contact;

      if (!endpoint) {
        const body = 'Name: ' + data.get('name') + '\nEmail: ' + data.get('email') +
          '\nGames: ' + data.get('games') + '\nDevice: ' + data.get('device') +
          '\nHeard about us: ' + (data.get('source') || '-') +
          '\nNewsletter: ' + (data.get('newsletter') ? 'yes' : 'no') +
          '\n\n' + (data.get('message') || '');
        openMail('Trial Access Request', body);
        status.textContent = 'Your email app should open with your request ready — just hit send. Nothing opened? Email us at ' + CONTACT_EMAIL + '.';
        status.className = 'form-status ok';
        return;
      }

      const btn = trialForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      status.textContent = 'Sending…';
      status.className = 'form-status';
      try {
        await postForm(endpoint, data, 'Trial access request: ' + data.get('games'));
        status.textContent = "Thanks! Your request is in. We'll email you access details within 2-3 business days.";
        status.className = 'form-status ok';
        trialForm.reset();
      } catch (err) {
        status.textContent = (err.userMessage ? err.userMessage + ' ' : "Sorry, your request couldn't be sent. ") + 'Please try again or email us at ' + CONTACT_EMAIL + '.';
        status.className = 'form-status err';
      } finally {
        btn.disabled = false;
      }
    });
  }

  // Keep the copyright year current
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // Gallery lightbox (simple)
  document.querySelectorAll('.gallery-strip img').forEach((img) => {
    img.addEventListener('click', () => {
      const overlay = document.createElement('div');
      overlay.style.cssText = 'position:fixed;inset:0;background:rgba(2,3,6,0.92);z-index:999;display:flex;align-items:center;justify-content:center;padding:40px;cursor:zoom-out;';
      const big = document.createElement('img');
      big.src = img.src;
      big.style.cssText = 'max-width:100%;max-height:100%;border-radius:12px;border:1px solid #1c2333;';
      overlay.appendChild(big);
      overlay.addEventListener('click', () => overlay.remove());
      document.body.appendChild(overlay);
    });
  });
});

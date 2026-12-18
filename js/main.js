// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.mobile-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      menu.classList.toggle('open');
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
  // Paste your form endpoints here (for example from formspree.io:
  // "https://formspree.io/f/abcdwxyz"). Until an endpoint is set, the forms
  // open the visitor's email app instead, so no message is ever silently lost.
  // ---------------------------------------------------------------------------
  const FORM_ENDPOINTS = {
    contact: '',
    newsletter: '',
  };
  const CONTACT_EMAIL = 'info@digibeast.com.au';

  const postForm = async (endpoint, data) => {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: data,
    });
    if (!res.ok) throw new Error('Request failed: ' + res.status);
  };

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

      if (!FORM_ENDPOINTS.newsletter) {
        openMail('Newsletter sign-up', 'Please add ' + input.value + ' to the DigiBeast Studios newsletter.');
        setNote('Your email app should open — send the message to finish signing up.');
        return;
      }

      btn.disabled = true;
      try {
        await postForm(FORM_ENDPOINTS.newsletter, new FormData(form));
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
        await postForm(FORM_ENDPOINTS.contact, data);
        status.textContent = "Thanks — your message has been sent. We'll get back to you within 2-3 business days.";
        status.className = 'form-status ok';
        contactForm.reset();
      } catch (err) {
        status.textContent = "Sorry, your message couldn't be sent. Please try again or email us at " + CONTACT_EMAIL + '.';
        status.className = 'form-status err';
      } finally {
        btn.disabled = false;
      }
    });
  }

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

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

  // Newsletter form (placeholder — no backend wired up yet)
  document.querySelectorAll('.newsletter-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      if (!input || !input.value) return;
      const btn = form.querySelector('button');
      const original = btn.innerHTML;
      btn.innerHTML = '&#10003;';
      input.value = '';
      setTimeout(() => { btn.innerHTML = original; }, 2000);
    });
  });

  // Contact form (placeholder — no backend wired up yet)
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = document.getElementById('form-status');
      const required = contactForm.querySelectorAll('[required]');
      let valid = true;
      required.forEach((field) => { if (!field.value.trim()) valid = false; });

      if (!valid) {
        status.textContent = 'Please fill in all required fields before sending.';
        status.className = 'form-status err';
        return;
      }

      status.textContent = "Thanks — your message has been queued. We'll get back to you within 2-3 business days.";
      status.className = 'form-status ok';
      contactForm.reset();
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
